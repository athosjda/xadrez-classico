// Persistent, serialized Stockfish 17.1 Web Worker wrapper.
// Keeps a single warm WASM engine instance (restarted cleanly on error/cancel)
// for fast position evaluation, move comparison, opponent move selection, and post-game review.

const WORKER_URL = './vendor/stockfish-17.1-lite-single-03e3232.js';

export function scoreToCp(entry) {
  if (!entry) return 0;
  if (entry.kind === 'mate') {
    const sign = entry.value >= 0 ? 1 : -1;
    return sign * (100000 - Math.min(999, Math.abs(entry.value)) * 100);
  }
  return entry.value;
}

// Convert side-to-move score into White-perspective centipawns
export function toWhiteCp(entry, turn) {
  const cp = scoreToCp(entry);
  return turn === 'w' ? cp : -cp;
}

export function formatScore(entry, perspectiveTurn = 'w', positionTurn = 'w') {
  if (!entry) return '0,0';
  const flip = perspectiveTurn === positionTurn ? 1 : -1;
  if (entry.kind === 'mate') {
    const v = entry.value * flip;
    return (v > 0 ? '+M' : '-M') + Math.abs(v);
  }
  const pawns = (entry.value * flip) / 100;
  return (pawns >= 0 ? '+' : '') + pawns.toFixed(1).replace('.', ',');
}

export class StockfishEngine {
  constructor() {
    this.worker = null;
    this.readyPromise = null;
    this.queue = Promise.resolve();
    this.activeSearch = null;
  }

  _ensureWorker() {
    if (this.worker && this.readyPromise) return this.readyPromise;
    this.worker = new Worker(WORKER_URL);
    this.readyPromise = new Promise((resolve, reject) => {
      let uciOk = false;
      const onMessage = ({ data }) => {
        if (typeof data !== 'string') return;
        if (data === 'uciok' && !uciOk) {
          uciOk = true;
          this.worker.postMessage('isready');
          return;
        }
        if (data === 'readyok') {
          this.worker.removeEventListener('message', onMessage);
          resolve();
        }
      };
      this.worker.addEventListener('message', onMessage);
      this.worker.onerror = (err) => {
        this._resetWorker();
        reject(err);
      };
      this.worker.postMessage('uci');
    });
    return this.readyPromise;
  }

  _resetWorker() {
    if (this.worker) {
      try { this.worker.terminate(); } catch {}
    }
    this.worker = null;
    this.readyPromise = null;
  }

  _runExclusive(taskFn) {
    const run = this.queue.then(() => taskFn(), () => taskFn());
    this.queue = run.catch(() => {});
    return run;
  }

  async analyze(fen, { depth = 11, multiPV = 1, searchMoves = null } = {}) {
    return this._runExclusive(async () => {
      await this._ensureWorker();
      return new Promise((resolve, reject) => {
        const lines = new Map();
        let bestmove = null;

        const cleanup = () => {
          this.worker?.removeEventListener('message', onMessage);
          this.worker?.removeEventListener('error', onError);
        };

        const onError = (err) => {
          cleanup();
          this._resetWorker();
          reject(err);
        };

        const onMessage = ({ data }) => {
          if (typeof data !== 'string') return;
          if (data.startsWith('info ') && data.includes(' pv ')) {
            const mpvMatch = data.match(/\bmultipv (\d+)/);
            const scoreMatch = data.match(/\bscore (cp|mate) (-?\d+)/);
            const depthMatch = data.match(/\bdepth (\d+)/);
            const pvMatch = data.match(/\bpv (.+)$/);
            if (scoreMatch && pvMatch) {
              const rank = mpvMatch ? Number(mpvMatch[1]) : 1;
              const pv = pvMatch[1].trim().split(/\s+/);
              lines.set(rank, {
                rank,
                depth: depthMatch ? Number(depthMatch[1]) : depth,
                kind: scoreMatch[1],
                value: Number(scoreMatch[2]),
                uci: pv[0],
                pv
              });
            }
          }
          if (data.startsWith('bestmove')) {
            bestmove = data.split(/\s+/)[1] || null;
            cleanup();
            const sorted = [...lines.values()].sort((a, b) => a.rank - b.rank);
            resolve({
              bestmove,
              best: sorted[0] || null,
              lines: sorted
            });
          }
        };

        this.worker.addEventListener('message', onMessage);
        this.worker.addEventListener('error', onError);
        this.worker.postMessage(`setoption name MultiPV value ${multiPV}`);
        this.worker.postMessage(`position fen ${fen}`);
        const sm = searchMoves && searchMoves.length ? ` searchmoves ${searchMoves.join(' ')}` : '';
        this.worker.postMessage(`go depth ${depth}${sm}`);
      });
    });
  }

  // Evaluate a specific move against the best move in `beforeFen`.
  async evaluateMove(beforeFen, playedUci, { depth = 11 } = {}) {
    const bestRes = await this.analyze(beforeFen, { depth, multiPV: 3 });
    const bestLine = bestRes.best;
    if (!bestLine) return { best: null, played: null, lines: [] };

    const matching = bestRes.lines.find((l) => l.uci === playedUci);
    if (matching) {
      return { best: bestLine, played: matching, lines: bestRes.lines };
    }

    const playedRes = await this.analyze(beforeFen, {
      depth,
      multiPV: 1,
      searchMoves: [playedUci]
    });
    return {
      best: bestLine,
      played: playedRes.best || bestLine,
      lines: bestRes.lines
    };
  }

  // Choose an opponent move calibrated by 6-tier difficulty level.
  // Levels: 'iniciante' | 'estudante' | 'intermediario' | 'clube' | 'avancado' | 'mestre'
  async chooseOpponentMove(fen, level = 'iniciante') {
    const config = {
      iniciante:     { depth: 6,  multiPV: 4, maxDropCp: 260, blunderChance: 0.32 },
      estudante:     { depth: 7,  multiPV: 4, maxDropCp: 190, blunderChance: 0.22 },
      intermediario: { depth: 8,  multiPV: 3, maxDropCp: 130, blunderChance: 0.15 },
      clube:         { depth: 10, multiPV: 3, maxDropCp: 75,  blunderChance: 0.08 },
      avancado:      { depth: 11, multiPV: 3, maxDropCp: 35,  blunderChance: 0.03 },
      mestre:        { depth: 13, multiPV: 2, maxDropCp: 8,   blunderChance: 0.0 }
    }[level] || { depth: 6, multiPV: 4, maxDropCp: 260, blunderChance: 0.32 };

    const res = await this.analyze(fen, { depth: config.depth, multiPV: config.multiPV });
    const lines = res.lines;
    if (!lines.length) {
      return { uci: res.bestmove, best: null, chosen: null, lines: [] };
    }

    const topScore = scoreToCp(lines[0]);
    let chosen = lines[0];

    if (lines.length > 1 && config.maxDropCp > 0) {
      // Never throw away a forced mate in 1-2 unless beginner misses it sometimes
      const candidates = lines.filter((line, idx) => {
        if (idx === 0) return true;
        const drop = topScore - scoreToCp(line);
        if (Math.random() < config.blunderChance) return drop <= config.maxDropCp * 2.2;
        return drop <= config.maxDropCp;
      });
      if (candidates.length > 1) {
        // Weighted pick favoring stronger moves slightly
        const r = Math.random();
        if (r < 0.55) chosen = candidates[0];
        else if (r < 0.85) chosen = candidates[Math.min(1, candidates.length - 1)];
        else chosen = candidates[candidates.length - 1];
      }
    }

    return {
      uci: chosen.uci,
      best: lines[0],
      chosen,
      lines
    };
  }

  destroy() {
    this._resetWorker();
  }
}

export const engine = new StockfishEngine();
