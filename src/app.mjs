import { Chess } from '../vendor/chess.mjs';
import { CLASSICS, CATEGORIES } from './classics.mjs';
import { generateSituationalPosition, describeInitialPrediction } from './situational.mjs';
import { engine, scoreToCp, toWhiteCp, formatScore } from './engine.mjs';
import {
  PIECE_NAMES,
  ptSan,
  localizeProseNotation,
  setNotationStyle,
  getNotationStyle,
  uciToPtSan,
  illegalReason,
  explainClassicMistake,
  evaluatePlayerMove,
  explainOpponentMoveForReasoning,
  buildNextMoveHint,
  computeReviewSummary
} from './coach.mjs';
import { mountBasicsView } from './basics.mjs';
import { ChessBoard } from './board.mjs';
import { sfx, setSoundEnabled, isSoundEnabled } from './sound.mjs';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'xadrez_classico_mastered_v1';
const NOTATION_KEY = 'xadrez_classico_notation_v1';
const THEME_KEY = 'xadrez_classico_theme_v1';

// Restore saved notation style
try {
  const savedStyle = localStorage.getItem(NOTATION_KEY);
  if (savedStyle) setNotationStyle(savedStyle);
} catch {}

// Load mastered classic play IDs
function loadMastered() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveMastered(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {}
}

// ============================================================================
// Application State
// ============================================================================
const state = {
  mode: 'classics', // 'classics' | 'opponent'
  sessionToken: 0,  // Monotonic token to ignore stale async callbacks
  flipped: false,
  selected: null,
  pendingPromo: null,
  busy: false,
  mastered: loadMastered(),

  lastCoachSpec: null,
  lastPlayerFeedbackSpec: null,
  // Mode 1: Classics Drill
  categoryFilter: 'all',
  classicPlay: null,
  classicGame: new Chess(),
  classicStepIndex: 0,
  classicStepErrors: 0,
  classicCompleted: false,
  classicFlashError: null,
  classicReveal: null, // { from, to, san }

  // Mode 2: Situational Opponent
  oppPhase: 'play', // 'play' | 'review'
  oppTemplate: null,
  oppInitialFen: '',
  oppPlayerColor: 'w',
  oppLevel: 'iniciante',
  oppGame: new Chess(),
  oppPrediction: null,
  oppInitialWhiteCp: 0,
  oppHintLines: null, // Stockfish MultiPV lines for player's current turn
  oppHint: null,      // Built graduated hint object for current level
  oppShowHintArrow: true,
  oppRevealOptionalArrow: false, // For 'estudante' level optional arrow toggle
  oppRecords: [], // { ply, moveNumber, color, san, lan, from, to, beforeFen, afterFen, grade, badge, symbol, lossCp, bestUci, bestSan, whiteCpAfter, evalEntryAfter, turnAfter, reviewText }
  oppOutcome: null, // { code: 'vitoria'|'derrota'|'empate', title, reason }
  oppLastBadge: null,
  reviewCursor: 0 // 0 = initial position, 1..oppRecords.length = after ply N
};

// ============================================================================
// Board Instance
// ============================================================================
const board = new ChessBoard($('board'), {
  onSquareClick: handleSquareClick,
  onMoveAttempt: handleMoveAttempt
});

// ============================================================================
// Helper Utilities
// ============================================================================
function nextSession() {
  state.sessionToken += 1;
  state.busy = false;
  state.selected = null;
  state.pendingPromo = null;
  state.classicFlashError = null;
  state.classicReveal = null;
  return state.sessionToken;
}

function setEngineStatus(text) {
  $('engine-status').textContent = text;
}

function updateMasteryPill() {
  $('mastery-pill').textContent = `${state.mastered.size} / ${CLASSICS.length} dominadas`;
}

function currentActiveGame() {
  if (state.mode === 'classics') return state.classicGame;
  if (state.oppPhase === 'review') {
    if (state.reviewCursor <= 0 || !state.oppRecords.length) {
      return new Chess(state.oppInitialFen);
    }
    const rec = state.oppRecords[state.reviewCursor - 1];
    return new Chess(rec.afterFen);
  }
  return state.oppGame;
}

function setPlayerFeedbackCard(spec) {
  state.lastPlayerFeedbackSpec = spec;
  const card = $('player-feedback-card');
  if (!spec) {
    card.hidden = true;
    return;
  }
  const { label = 'SEU ÚLTIMO LANCE', title = '', body = '', tone = 'info', pill = null, pillKind = 'neutro' } = spec;
  card.hidden = false;
  card.className = `card coach-card tone-${tone}`;
  $('pf-label').textContent = label;
  $('pf-title').textContent = localizeProseNotation(title);
  $('pf-body').textContent = localizeProseNotation(body);

  const pillEl = $('pf-pill');
  if (pill) {
    pillEl.hidden = false;
    pillEl.className = `quality-pill pill-${pillKind}`;
    pillEl.textContent = pill;
  } else {
    pillEl.hidden = true;
  }
}

function setCoachCard(spec) {
  state.lastCoachSpec = spec;
  const { label, title, body, tone = 'info', pill = null, pillKind = 'neutro', extraHtml = '', actions = [] } = spec;
  const card = $('coach-card');
  card.className = `card coach-card tone-${tone}`;
  $('coach-label').textContent = label || 'ORIENTAÇÃO DO TREINADOR';
  $('coach-title').textContent = localizeProseNotation(title || '');
  $('coach-body').textContent = localizeProseNotation(body || '');

  const pillEl = $('coach-pill');
  if (pill) {
    pillEl.hidden = false;
    pillEl.className = `quality-pill pill-${pillKind}`;
    pillEl.textContent = pill;
  } else {
    pillEl.hidden = true;
  }

  const extraEl = $('coach-extra');
  if (extraHtml) {
    extraEl.hidden = false;
    extraEl.innerHTML = localizeProseNotation(extraHtml);
  } else {
    extraEl.hidden = true;
    extraEl.innerHTML = '';
  }

  const actionsEl = $('coach-actions');
  actionsEl.replaceChildren();
  for (const act of actions) {
    const btn = document.createElement('button');
    btn.className = act.primary ? 'primary-btn' : 'secondary-btn';
    btn.textContent = localizeProseNotation(act.label);
    btn.onclick = act.onClick;
    actionsEl.append(btn);
  }
}

function updateEvalBar(whiteCp, show = false) {
  const bar = $('eval-bar');
  bar.hidden = !show;
  if (!show) return;

  // Map centipawns to 5%..95% height smoothly
  const clamped = Math.max(-1000, Math.min(1000, whiteCp || 0));
  const pct = 50 + (clamped / 1000) * 45;
  const fillPct = state.flipped ? 100 - pct : pct;
  $('eval-fill').style.height = `${Math.max(4, Math.min(96, fillPct))}%`;

  let txt = '0,0';
  if (Math.abs(whiteCp) >= 90000) {
    const m = Math.max(1, Math.round((100000 - Math.abs(whiteCp)) / 100));
    txt = (whiteCp > 0 ? '+M' : '-M') + m;
  } else {
    const pawns = (whiteCp / 100).toFixed(1).replace('.', ',');
    txt = (whiteCp > 0 ? '+' : '') + pawns;
  }
  $('eval-text').textContent = txt;
}

// ============================================================================
// Promotion Dialog
// ============================================================================
function askPromotion(color, onPick) {
  const dialog = $('promotion-dialog');
  const box = $('promotion-choices');
  box.replaceChildren();
  for (const p of ['q', 'r', 'b', 'n']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'promo-btn';
    btn.innerHTML = `<img alt="" src="assets/pieces/${color}${p.toUpperCase()}.png"><span>${PIECE_NAMES[p]}</span>`;
    btn.onclick = () => {
      dialog.close();
      onPick(p);
    };
    box.append(btn);
  }
  dialog.showModal();
}

// ============================================================================
// Board Rendering & Status Bars
// ============================================================================
function renderBoardAndChrome() {
  const game = currentActiveGame();
  const isClassics = state.mode === 'classics';
  const isReview = state.mode === 'opponent' && state.oppPhase === 'review';

  let legalTargets = [];
  if (state.selected && !state.busy && !isReview && !game.isGameOver()) {
    legalTargets = game.moves({ square: state.selected, verbose: true });
  }

  let lastMove = null;
  let arrows = [];
  let badge = null;
  let flashError = null;
  let revealSquares = null;
  let focusSquare = null;

  if (isClassics) {
    const hist = state.classicGame.history({ verbose: true });
    lastMove = hist.at(-1) || null;
    flashError = state.classicFlashError;
    if (state.classicReveal) {
      revealSquares = { from: state.classicReveal.from, to: state.classicReveal.to };
      arrows.push({ from: state.classicReveal.from, to: state.classicReveal.to, color: '#1a7a52', opacity: 0.92 });
    }
  } else if (isReview) {
    if (state.reviewCursor > 0) {
      const rec = state.oppRecords[state.reviewCursor - 1];
      lastMove = { from: rec.from, to: rec.to };
      if (rec.grade && rec.symbol) {
        badge = {
          square: rec.to,
          text: rec.symbol,
          kind: rec.grade,
          title: rec.reviewText
        };
      }
      if (rec.bestUci && rec.bestUci !== rec.lan && (rec.lossCp || 0) > 15) {
        arrows.push({
          from: rec.bestUci.slice(0, 2),
          to: rec.bestUci.slice(2, 4),
          color: '#176b54',
          opacity: 0.9
        });
      }
    }
  } else {
    const hist = state.oppGame.history({ verbose: true });
    lastMove = hist.at(-1) || null;
    badge = state.oppLastBadge;
    if (!state.busy && state.oppGame.turn() === state.oppPlayerColor && state.oppHint?.enabled) {
      if (state.oppHint.arrow && state.oppShowHintArrow) {
        arrows.push(state.oppHint.arrow);
      } else if (state.oppHint.optionalArrow && state.oppRevealOptionalArrow) {
        arrows.push(state.oppHint.optionalArrow);
      }
      if (state.oppHint.focusSquare) {
        focusSquare = state.oppHint.focusSquare;
      }
    }
  }

  const playerSide = isClassics ? state.classicPlay?.side : state.oppPlayerColor;

  board.render({
    game,
    flipped: state.flipped,
    selected: state.selected,
    legalTargets,
    lastMove,
    arrows,
    badge,
    flashError,
    revealSquares,
    focusSquare,
    interactive: !isReview && !state.busy,
    playerTurnOnly: playerSide
  });

  // Top & bottom player bars
  const topWhite = state.flipped;
  const bottomWhite = !state.flipped;
  $('top-dot').className = `color-dot ${topWhite ? 'white' : 'black'}`;
  $('bottom-dot').className = `color-dot ${bottomWhite ? 'white' : 'black'}`;
  $('top-label').textContent = topWhite ? 'Brancas' : 'Pretas';
  $('bottom-label').textContent = bottomWhite ? 'Brancas' : 'Pretas';

  const topIsPlayer = (topWhite ? 'w' : 'b') === playerSide;
  $('top-tag').textContent = topIsPlayer ? 'Você' : isClassics ? 'Linha Clássica' : 'Adversário (Stockfish)';
  $('bottom-tag').textContent = !topIsPlayer ? 'Você' : isClassics ? 'Linha Clássica' : 'Adversário (Stockfish)';

  // Status pill
  const statusEl = $('board-status');
  if (isReview) {
    statusEl.textContent = state.reviewCursor === 0 ? 'Posição inicial' : `Revisão · lance ${state.reviewCursor}/${state.oppRecords.length}`;
  } else if (isClassics) {
    if (state.classicCompleted) statusEl.textContent = 'Jogada concluída ✓';
    else if (state.busy) statusEl.textContent = 'Processando...';
    else statusEl.textContent = `Sua vez (${playerSide === 'w' ? 'Brancas' : 'Pretas'})`;
  } else {
    if (state.oppGame.isCheckmate()) statusEl.textContent = 'Xeque-mate';
    else if (state.oppGame.isDraw()) statusEl.textContent = 'Empate';
    else if (state.busy) statusEl.textContent = 'Adversário pensando...';
    else if (state.oppGame.turn() === playerSide) statusEl.textContent = (state.oppGame.isCheck() ? 'Xeque · ' : '') + 'Sua vez';
    else statusEl.textContent = 'Vez do adversário';
  }

  renderMoveHistory();
}

function renderMoveHistory() {
  const listEl = $('moves-list');
  const isClassics = state.mode === 'classics';
  const isReview = state.mode === 'opponent' && state.oppPhase === 'review';

  if (isClassics) {
    const hist = state.classicGame.history({ verbose: true });
    if (!hist.length) {
      listEl.innerHTML = '<p class="muted-small">Aguardando o primeiro lance.</p>';
      return;
    }
    const rows = new Map();
    for (const m of hist) {
      const n = m.before.split(' ')[5];
      if (!rows.has(n)) rows.set(n, { w: '…', b: '' });
      rows.get(n)[m.color] = ptSan(m.san);
    }
    listEl.innerHTML = [...rows.entries()]
      .map(([n, pair]) => `<div class="move-row"><span class="move-num">${n}.</span><span class="move-cell">${pair.w}</span><span class="move-cell">${pair.b}</span></div>`)
      .join('');
    listEl.scrollTop = listEl.scrollHeight;
    return;
  }

  // Opponent Mode (Play or Review)
  if (!state.oppRecords.length) {
    listEl.innerHTML = '<p class="muted-small">Nenhum lance jogado ainda nesta situação.</p>';
    return;
  }

  const rows = [];
  let current = null;
  state.oppRecords.forEach((rec, idx) => {
    const ply = idx + 1;
    if (rec.color === 'w' || !current) {
      current = { num: rec.moveNumber, w: null, b: null };
      rows.push(current);
    }
    current[rec.color] = { rec, ply };
    if (rec.color === 'b') current = null;
  });

  listEl.replaceChildren();
  for (const row of rows) {
    const div = document.createElement('div');
    div.className = 'move-row';

    const numSpan = document.createElement('span');
    numSpan.className = 'move-num';
    numSpan.textContent = `${row.num}.`;
    div.append(numSpan);

    for (const side of ['w', 'b']) {
      const cell = row[side];
      if (!cell) {
        const empty = document.createElement('span');
        empty.className = 'move-cell';
        empty.textContent = side === 'w' ? '…' : '';
        div.append(empty);
        continue;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'move-cell' + (isReview ? ' clickable' : '') + (isReview && state.reviewCursor === cell.ply ? ' active' : '');
      const dot = cell.rec.grade && cell.rec.color === state.oppPlayerColor
        ? `<span class="move-dot ${cell.rec.grade}"></span>`
        : '';
      btn.innerHTML = `${dot}<span>${ptSan(cell.rec.san)}</span>`;
      if (isReview) {
        btn.onclick = () => goToReviewPly(cell.ply);
      }
      div.append(btn);
    }
    listEl.append(div);
  }
  if (!isReview) listEl.scrollTop = listEl.scrollHeight;
}

// ============================================================================
// Board Input Handling (Shared across Modes)
// ============================================================================
function handleSquareClick(sq) {
  if (state.busy) return;
  if (state.mode === 'opponent' && state.oppPhase === 'review') return;

  const game = state.mode === 'classics' ? state.classicGame : state.oppGame;
  const playerSide = state.mode === 'classics' ? state.classicPlay?.side : state.oppPlayerColor;

  if (game.isGameOver() || (state.mode === 'classics' && state.classicCompleted)) return;
  if (game.turn() !== playerSide) return;

  if (state.selected) {
    if (state.selected === sq) {
      state.selected = null;
      renderBoardAndChrome();
      return;
    }
    const pieceAtSq = game.get(sq);
    if (pieceAtSq && pieceAtSq.color === playerSide) {
      state.selected = sq;
      renderBoardAndChrome();
      return;
    }
    handleMoveAttempt(state.selected, sq);
    return;
  }

  const piece = game.get(sq);
  if (piece && piece.color === playerSide) {
    state.selected = sq;
    renderBoardAndChrome();
  }
}

function handleMoveAttempt(from, to) {
  if (state.busy) return;
  const game = state.mode === 'classics' ? state.classicGame : state.oppGame;
  const playerSide = state.mode === 'classics' ? state.classicPlay?.side : state.oppPlayerColor;
  if (game.turn() !== playerSide) return;

  const matching = game.moves({ square: from, verbose: true }).filter((m) => m.to === to);
  if (!matching.length) {
    // Illegal move explanation
    const reason = illegalReason(game, from, to);
    sfx.error();
    setCoachCard({
      label: 'MOVIMENTO ILEGAL',
      title: `Não é possível mover ${from} → ${to}`,
      body: reason,
      tone: 'okay',
      pill: 'Regra do xadrez',
      pillKind: 'okay'
    });
    state.selected = null;
    renderBoardAndChrome();
    return;
  }

  const execute = (promotion) => {
    state.selected = null;
    if (state.mode === 'classics') {
      submitClassicMove(from, to, promotion);
    } else {
      submitOpponentModePlayerMove(from, to, promotion);
    }
  };

  if (matching.some((m) => m.promotion)) {
    askPromotion(playerSide, (promo) => execute(promo));
  } else {
    execute(undefined);
  }
}

// ============================================================================
// MODE 1: TREINO DE JOGADAS CLÁSSICAS
// ============================================================================
function filteredClassics() {
  if (state.categoryFilter === 'all') return CLASSICS;
  return CLASSICS.filter((c) => c.category === state.categoryFilter);
}

function renderCatalogUI() {
  const filtersEl = $('category-filters');
  filtersEl.replaceChildren();
  for (const cat of Object.values(CATEGORIES)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-pill' + (state.categoryFilter === cat.id ? ' active' : '');
    btn.textContent = cat.label;
    btn.onclick = () => {
      state.categoryFilter = cat.id;
      renderCatalogUI();
    };
    filtersEl.append(btn);
  }

  const list = filteredClassics();
  $('catalog-count').textContent = `${list.length} jogadas disponíveis`;

  const sel = $('play-selector');
  sel.replaceChildren(
    ...list.map((p) => {
      const done = state.mastered.has(p.id) ? '✓ ' : '';
      const sideTxt = p.side === 'w' ? 'Brancas' : 'Pretas';
      return new Option(`${done}${p.title} (${sideTxt} · ${p.difficulty})`, p.id, false, state.classicPlay?.id === p.id);
    })
  );
}

function drawRandomClassic(avoidCurrent = true) {
  const pool = filteredClassics();
  if (!pool.length) return;
  const unmastered = pool.filter((p) => !state.mastered.has(p.id) && (!avoidCurrent || p.id !== state.classicPlay?.id));
  const candidates = unmastered.length
    ? unmastered
    : pool.length > 1 && avoidCurrent
      ? pool.filter((p) => p.id !== state.classicPlay?.id)
      : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  loadClassicPlay(chosen);
}

function loadClassicPlay(play) {
  const token = nextSession();
  state.classicPlay = play;
  state.classicGame = play.fen === 'start' ? new Chess() : new Chess(play.fen);
  state.classicStepIndex = 0;
  state.classicStepErrors = 0;
  state.classicCompleted = false;
  state.flipped = play.side === 'b';

  renderCatalogUI();
  updateClassicMissionUI();
  updateEvalBar(0, false);

  setCoachCard({
    label: 'JOGADA SORTEADA',
    title: `Desenvolva: ${play.title}`,
    body: `Você joga com as ${play.side === 'w' ? 'Brancas' : 'Pretas'}. Faça o primeiro lance no tabuleiro! Se errar, eu volto a peça e explico o motivo.`,
    tone: 'info'
  });

  renderBoardAndChrome();

  // If the opening step belongs to the opponent, auto-play it after a short pause
  maybePlayClassicOpponentStep(token);
}

function updateClassicMissionUI() {
  const play = state.classicPlay;
  if (!play) return;

  const catLabel = CATEGORIES[play.category]?.label || play.category;
  $('mission-badge').textContent = `${catLabel} · ${play.difficulty}`;
  $('mission-source').textContent = play.source;
  $('mission-title').textContent = play.title;
  $('mission-desc').textContent = localizeProseNotation(play.intro);

  const playerSteps = play.steps.filter((s) => !s.opponent);
  const completedPlayerSteps = play.steps.slice(0, state.classicStepIndex).filter((s) => !s.opponent).length;
  const currentNum = Math.min(playerSteps.length, completedPlayerSteps + 1);

  $('drill-step-label').textContent = state.classicCompleted
    ? `Concluída! (${playerSteps.length}/${playerSteps.length} lances)`
    : `Seu lance ${currentNum} de ${playerSteps.length}`;

  const attEl = $('drill-attempts-label');
  if (state.classicCompleted) {
    attEl.textContent = 'Dominada ✓';
    attEl.className = 'attempts-ok';
  } else if (state.classicStepErrors === 0) {
    attEl.textContent = '1ª tentativa';
    attEl.className = 'attempts-ok';
  } else if (state.classicStepErrors === 1) {
    attEl.textContent = '2ª tentativa (1 erro)';
    attEl.className = 'attempts-warn';
  } else {
    attEl.textContent = 'Resposta revelada';
    attEl.className = 'attempts-reveal';
  }

  const pct = playerSteps.length ? (completedPlayerSteps / playerSteps.length) * 100 : 100;
  $('drill-progress-fill').style.width = `${pct}%`;
}

function maybePlayClassicOpponentStep(token) {
  const play = state.classicPlay;
  if (!play || state.classicStepIndex >= play.steps.length) return;
  const step = play.steps[state.classicStepIndex];
  if (!step.opponent) return;

  state.busy = true;
  renderBoardAndChrome();

  setTimeout(() => {
    if (state.sessionToken !== token || state.mode !== 'classics') return;
    const m = state.classicGame.move(step.san);
    if (m) {
      if (state.classicGame.isCheck()) sfx.check();
      else if (m.captured) sfx.capture();
      else sfx.move();
    }
    state.classicStepIndex += 1;
    state.busy = false;

    if (state.classicStepIndex >= play.steps.length) {
      finishClassicPlay();
    } else {
      updateClassicMissionUI();
      setCoachCard({
        label: 'RESPOSTA DA LINHA CLÁSSICA',
        title: `Adversário respondeu ${ptSan(step.san)}`,
        body: step.why || 'Agora é a sua vez de continuar o desenvolvimento clássico!',
        tone: 'info'
      });
      renderBoardAndChrome();
    }
  }, 560);
}

async function submitClassicMove(from, to, promotion) {
  const token = state.sessionToken;
  const play = state.classicPlay;
  const step = play.steps[state.classicStepIndex];
  if (!step || step.opponent) return;

  const beforeFen = state.classicGame.fen();
  const move = state.classicGame.move({ from, to, promotion });
  if (!move) return;

  const normalize = (s) => s.replace(/[+#!?]/g, '');
  const expected = normalize(step.san);
  const alts = (step.alt || []).map(normalize);
  const isCorrect = normalize(move.san) === expected || alts.includes(normalize(move.san));

  if (isCorrect) {
    if (state.classicGame.isCheck()) sfx.check();
    else sfx.correct();

    state.classicStepErrors = 0;
    state.classicReveal = null;
    state.classicStepIndex += 1;
    updateClassicMissionUI();

    if (state.classicStepIndex >= play.steps.length) {
      finishClassicPlay(step.why);
    } else {
      setCoachCard({
        label: 'LANCE CORRETO',
        title: `${ptSan(move.san)} — Excelente!`,
        body: step.why,
        tone: 'bom',
        pill: 'Correto ✓',
        pillKind: 'bom'
      });
      renderBoardAndChrome();
      maybePlayClassicOpponentStep(token);
    }
    return;
  }

  // WRONG MOVE!
  state.classicStepErrors += 1;
  const errorCount = state.classicStepErrors;
  state.busy = true;
  state.classicFlashError = { from: move.from, to: move.to };

  if (errorCount === 1) sfx.error();
  else sfx.reveal();

  renderBoardAndChrome();

  // Pause briefly so the user sees the wrong move before reverting it automatically
  await new Promise((r) => setTimeout(r, 560));
  if (state.sessionToken !== token || state.mode !== 'classics') return;

  state.classicGame.undo();
  state.classicFlashError = null;
  state.busy = false;
  updateClassicMissionUI();

  if (errorCount === 1) {
    // 1st error: Revert + explain why it was wrong + directional hint (do NOT reveal answer yet)
    const initialMsg = explainClassicMistake(move, step, null);
    setCoachCard({
      label: '1º ERRO · LANCE DESFEITO',
      title: initialMsg.title,
      body: initialMsg.explanation,
      tone: 'ruim',
      pill: 'Tente novamente',
      pillKind: 'ruim',
      extraHtml: `<strong>💡 Dica para tentar de novo:</strong> ${initialMsg.hint}`
    });
    renderBoardAndChrome();

    // Enrich mistake explanation asynchronously with Stockfish concrete analysis
    setEngineStatus('Stockfish analisando o erro...');
    try {
      const evalData = await engine.evaluateMove(beforeFen, move.lan, { depth: 10 });
      if (state.sessionToken !== token || state.mode !== 'classics' || state.classicStepErrors !== 1) return;
      const enriched = explainClassicMistake(move, step, evalData);
      setCoachCard({
        label: '1º ERRO · LANCE DESFEITO',
        title: enriched.title,
        body: enriched.explanation,
        tone: 'ruim',
        pill: 'Tente novamente',
        pillKind: 'ruim',
        extraHtml: `<strong>💡 Dica para tentar de novo:</strong> ${enriched.hint}`
      });
    } catch {
      // Keep pedagogical explanation already shown
    } finally {
      if (state.sessionToken === token) setEngineStatus('Stockfish 17.1 pronto');
    }
  } else {
    // 2nd error: Revert + REVEAL the exact right move with arrow + explain WHY it is right!
    const probe = new Chess(beforeFen);
    const correctMove = probe.move(step.san);
    if (correctMove) {
      state.classicReveal = { from: correctMove.from, to: correctMove.to, san: step.san };
    }
    const rightLabel = ptSan(step.san);
    setCoachCard({
      label: '2º ERRO · JOGADA CORRETA REVELADA',
      title: `O lance certo é ${rightLabel} (${correctMove?.from || ''} → ${correctMove?.to || ''})`,
      body: step.why,
      tone: 'reveal',
      pill: 'Seta no tabuleiro',
      pillKind: 'okay',
      extraHtml: `Você tentou <strong>${ptSan(move.san)}</strong>. Execute a seta <strong>${rightLabel}</strong> no tabuleiro (ou clique no botão abaixo) para continuar a sequência.`,
      actions: [
        {
          label: `▶ Executar ${rightLabel}`,
          primary: true,
          onClick: () => {
            if (!correctMove || state.sessionToken !== token) return;
            submitClassicMove(correctMove.from, correctMove.to, correctMove.promotion);
          }
        }
      ]
    });
    renderBoardAndChrome();
  }
}

function finishClassicPlay(lastWhy = '') {
  const play = state.classicPlay;
  state.classicCompleted = true;
  state.classicReveal = null;
  state.mastered.add(play.id);
  saveMastered(state.mastered);
  updateMasteryPill();
  renderCatalogUI();
  updateClassicMissionUI();
  sfx.victory();

  setCoachCard({
    label: 'JOGADA CLÁSSICA DOMINADA',
    title: `Parabéns! Você completou ${play.title}`,
    body: lastWhy ? `${lastWhy} ${play.takeaway}` : play.takeaway,
    tone: 'bom',
    pill: 'Concluída 🏆',
    pillKind: 'bom',
    extraHtml: `<strong>Referência:</strong> ${play.source}`,
    actions: [
      { label: '🎲 Sortear Próxima Jogada', primary: true, onClick: () => drawRandomClassic(true) },
      { label: '↺ Treinar Novamente', primary: false, onClick: () => loadClassicPlay(play) }
    ]
  });
  renderBoardAndChrome();
}

// ============================================================================
// MODE 2: ADVERSÁRIO SITUACIONAL (STOCKFISH) + REVISÃO PÓS-PARTIDA
// ============================================================================
function renderNextMoveHintUI() {
  const card = $('next-hint-card');
  if (state.mode !== 'opponent' || state.oppPhase !== 'play' || state.oppGame.isGameOver()) {
    card.hidden = true;
    return;
  }

  card.hidden = false;
  const level = state.oppLevel;
  card.className = `card hint-card hint-level-${level}`;

  const hint = buildNextMoveHint(state.oppGame.fen(), state.oppHintLines, level);
  state.oppHint = hint;

  if (!hint) {
    card.hidden = true;
    return;
  }

  const pillEl = $('hint-level-pill');
  pillEl.textContent = hint.badge;
  const pillMap = {
    iniciante: 'pill-bom',
    estudante: 'pill-bom',
    intermediario: 'pill-neutro',
    clube: 'pill-okay',
    avancado: 'pill-okay',
    mestre: 'pill-neutro'
  };
  pillEl.className = `quality-pill ${pillMap[level] || 'pill-neutro'}`;

  $('hint-title').textContent = localizeProseNotation(hint.title);
  $('hint-body').textContent = localizeProseNotation(hint.body);

  const actionsEl = $('hint-actions');
  actionsEl.replaceChildren();
  if (level === 'iniciante' && hint.arrow) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary-btn';
    btn.textContent = state.oppShowHintArrow ? '🙈 Ocultar seta no tabuleiro' : '👁 Mostrar seta no tabuleiro';
    btn.onclick = () => {
      state.oppShowHintArrow = !state.oppShowHintArrow;
      renderNextMoveHintUI();
      renderBoardAndChrome();
    };
    actionsEl.append(btn);
  } else if (level === 'estudante' && hint.optionalArrow) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary-btn';
    btn.textContent = state.oppRevealOptionalArrow ? '🙈 Esconder seta' : '💡 Preciso de ajuda: mostrar seta';
    btn.onclick = () => {
      state.oppRevealOptionalArrow = !state.oppRevealOptionalArrow;
      renderNextMoveHintUI();
      renderBoardAndChrome();
    };
    actionsEl.append(btn);
  }
}

async function refreshPlayerNextHint(token) {
  if (state.mode !== 'opponent' || state.oppPhase !== 'play' || state.oppGame.isGameOver()) return;
  if (state.oppGame.turn() !== state.oppPlayerColor) return;

  if (state.oppLevel === 'mestre') {
    state.oppHintLines = null;
    renderNextMoveHintUI();
    renderBoardAndChrome();
    return;
  }

  state.oppHintLines = null;
  renderNextMoveHintUI();
  setEngineStatus('Preparando dica da próxima jogada...');
  try {
    const res = await engine.analyze(state.oppGame.fen(), { depth: 9, multiPV: 2 });
    if (state.sessionToken !== token || state.mode !== 'opponent' || state.oppPhase !== 'play') return;
    state.oppHintLines = res.lines;
    renderNextMoveHintUI();
    renderBoardAndChrome();
  } catch {
    // Non-fatal
  } finally {
    if (state.sessionToken === token) setEngineStatus('Stockfish 17.1 pronto');
  }
}

async function startNewSituationalMatch(reuseCurrentTemplate = false) {
  const token = nextSession();
  state.oppPhase = 'play';
  state.oppRecords = [];
  state.oppOutcome = null;
  state.oppLastBadge = null;
  state.oppHintLines = null;
  state.oppHint = null;
  state.oppRevealOptionalArrow = false;
  state.reviewCursor = 0;

  let chosen;
  if (reuseCurrentTemplate && state.oppTemplate && state.oppInitialFen) {
    chosen = {
      template: state.oppTemplate,
      side: state.oppPlayerColor,
      fen: state.oppInitialFen
    };
  } else {
    chosen = generateSituationalPosition(state.oppTemplate?.id);
  }

  state.oppTemplate = chosen.template;
  state.oppPlayerColor = chosen.side;
  state.oppInitialFen = chosen.fen;
  state.oppGame = new Chess(chosen.fen);
  state.flipped = chosen.side === 'b';
  state.oppPrediction = null;
  state.oppInitialWhiteCp = 0;

  // Toggle Mode 2 active panels
  $('review-summary-card').hidden = true;
  $('review-nav').hidden = true;
  $('match-controls-card').hidden = false;
  $('coach-card').hidden = false;
  setPlayerFeedbackCard(null);
  renderNextMoveHintUI();
  updateEvalBar(0, false);

  // Update Mission Card
  $('mission-badge').textContent = `Modo Adversário · ${chosen.side === 'w' ? 'Você de Brancas' : 'Você de Pretas'}`;
  $('mission-source').textContent = chosen.template.classicRef;
  $('mission-title').textContent = chosen.template.theme;
  $('mission-desc').textContent =
    'Posição situacional inspirada na jogada clássica acima — peças em variação realista de partida. Jogue até o fim (vitória, derrota ou empate) e revise tudo depois!';

  const predBox = $('prediction-box');
  predBox.hidden = false;
  predBox.className = 'prediction-box';
  $('pred-badge').textContent = 'Stockfish avaliando posição inicial...';
  $('pred-theme').textContent = '';
  $('pred-headline').textContent = 'Calculando se a posição tende a Vitória ou Empate...';
  $('pred-detail').textContent = chosen.template.brief;

  setCoachCard({
    label: 'INÍCIO DA PARTIDA SITUACIONAL',
    title: 'Analise o tabuleiro e faça seu primeiro lance',
    body: 'A cada movimento seu, vou indicar se foi Bom, Okay ou Ruim. A cada resposta do adversário, darei uma dica para você raciocinar — e o guia de próxima jogada se adapta ao nível de dificuldade!',
    tone: 'info'
  });

  renderBoardAndChrome();

  // Analyze initial FEN with Stockfish (MultiPV 2) to set Victory/Draw prediction AND initial graduated hint!
  setEngineStatus('Stockfish avaliando posição inicial...');
  try {
    const res = await engine.analyze(chosen.fen, { depth: 11, multiPV: 2 });
    if (state.sessionToken !== token || state.mode !== 'opponent') return;
    const posTurn = state.oppGame.turn();
    state.oppInitialWhiteCp = res.best ? toWhiteCp(res.best, posTurn) : 0;
    const pred = describeInitialPrediction(res.best, posTurn, chosen.side, chosen.template);
    state.oppPrediction = pred;
    predBox.className = `prediction-box pred-${pred.kind}`;
    $('pred-badge').textContent = pred.badge;
    $('pred-theme').textContent = `Avaliação: ${formatScore(res.best, chosen.side, posTurn)}`;
    $('pred-headline').textContent = pred.headline;
    $('pred-detail').textContent = pred.detail;

    // Populate initial next-move coaching hint using the same Stockfish analysis
    state.oppHintLines = res.lines;
    renderNextMoveHintUI();
    renderBoardAndChrome();
  } catch {
    const fallback = describeInitialPrediction(null, state.oppGame.turn(), chosen.side, chosen.template);
    state.oppPrediction = fallback;
    predBox.className = `prediction-box pred-${fallback.kind}`;
    $('pred-badge').textContent = fallback.badge;
    $('pred-headline').textContent = fallback.headline;
    $('pred-detail').textContent = fallback.detail;
  } finally {
    if (state.sessionToken === token) setEngineStatus('Stockfish 17.1 pronto');
  }
}

async function submitOpponentModePlayerMove(from, to, promotion) {
  const token = state.sessionToken;
  const beforeFen = state.oppGame.fen();
  const moveNum = Number(beforeFen.split(' ')[5]);
  const move = state.oppGame.move({ from, to, promotion });
  if (!move) return;

  if (state.oppGame.isCheck()) sfx.check();
  else if (move.captured) sfx.capture();
  else sfx.move();

  const record = {
    ply: state.oppRecords.length + 1,
    moveNumber: moveNum,
    color: move.color,
    san: move.san,
    lan: move.lan,
    from: move.from,
    to: move.to,
    beforeFen,
    afterFen: move.after,
    grade: 'okay',
    badge: 'Okay',
    symbol: '',
    lossCp: 0,
    bestUci: null,
    bestSan: null,
    whiteCpAfter: state.oppInitialWhiteCp,
    reviewText: `Você jogou ${ptSan(move.san)}.`
  };
  state.oppRecords.push(record);
  state.busy = true;
  state.oppLastBadge = null;
  state.oppHint = null;
  state.oppHintLines = null;
  state.oppRevealOptionalArrow = false;
  renderBoardAndChrome();

  // Evaluate player's move with Stockfish
  setEngineStatus('Avaliando seu lance...');
  try {
    const evalData = await engine.evaluateMove(beforeFen, move.lan, { depth: 10 });
    if (state.sessionToken !== token || state.mode !== 'opponent') return;

    const assessed = evaluatePlayerMove(move, evalData);
    record.grade = assessed.grade;
    record.badge = assessed.badge;
    record.symbol = assessed.symbol;
    record.lossCp = assessed.lossCp;
    record.bestUci = assessed.bestUci;
    record.bestSan = assessed.bestSan;
    record.reviewText = assessed.reviewText;
    if (evalData.played) {
      record.whiteCpAfter = toWhiteCp(evalData.played, move.color);
    }

    if (state.oppLevel !== 'mestre') {
      state.oppLastBadge = {
        square: move.to,
        text: assessed.symbol,
        kind: assessed.grade,
        title: assessed.inGameTitle
      };

      setPlayerFeedbackCard({
        label: 'SEU ÚLTIMO LANCE',
        title: assessed.inGameTitle,
        body: assessed.inGameHint,
        tone: assessed.grade,
        pill: assessed.badge,
        pillKind: assessed.grade
      });
    } else {
      state.oppLastBadge = null;
      setPlayerFeedbackCard({
        label: 'SEU ÚLTIMO LANCE · MESTRE',
        title: `${ptSan(move.san)} jogado`,
        body: 'Lance registrado (avaliação completa disponível na Revisão Pós-Partida).',
        tone: 'info'
      });
    }
    renderBoardAndChrome();
  } catch {
    // Continue game even if eval fails
  }

  // Check if player's move finished the match
  if (checkAndFinishOpponentMatch()) return;

  // Give the player a comfortable beat to see their move + badge before the opponent replies
  setEngineStatus('Adversário calculando resposta...');
  await new Promise((r) => setTimeout(r, 750));
  if (state.sessionToken !== token || state.mode !== 'opponent') return;

  try {
    const oppBeforeFen = state.oppGame.fen();
    const oppMoveNum = Number(oppBeforeFen.split(' ')[5]);
    const choice = await engine.chooseOpponentMove(oppBeforeFen, state.oppLevel);
    if (state.sessionToken !== token || state.mode !== 'opponent') return;

    const uci = choice.uci;
    const oppMove = uci
      ? state.oppGame.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
      : state.oppGame.move(state.oppGame.moves()[0]);

    if (!oppMove) {
      state.busy = false;
      checkAndFinishOpponentMatch();
      return;
    }

    if (state.oppGame.isCheck()) sfx.check();
    else if (oppMove.captured) sfx.capture();
    else sfx.move();

    const oppLoss = choice.best && choice.chosen ? Math.max(0, scoreToCp(choice.best) - scoreToCp(choice.chosen)) : 0;
    const oppWhiteCp = choice.chosen ? toWhiteCp(choice.chosen, oppMove.color) : record.whiteCpAfter;
    const oppReasoning = explainOpponentMoveForReasoning(oppMove, state.oppPlayerColor, choice);

    const oppRec = {
      ply: state.oppRecords.length + 1,
      moveNumber: oppMoveNum,
      color: oppMove.color,
      san: oppMove.san,
      lan: oppMove.lan,
      from: oppMove.from,
      to: oppMove.to,
      beforeFen: oppBeforeFen,
      afterFen: oppMove.after,
      grade: oppLoss >= 150 ? 'ruim' : oppLoss >= 65 ? 'okay' : 'bom',
      badge: oppLoss >= 150 ? 'Vacilo' : 'Bom',
      symbol: oppLoss >= 150 ? '?' : '',
      lossCp: oppLoss,
      bestUci: choice.best?.uci || oppMove.lan,
      bestSan: choice.best ? uciToPtSan(oppBeforeFen, choice.best.uci) : ptSan(oppMove.san),
      whiteCpAfter: oppWhiteCp,
      reviewText:
        oppLoss >= 120
          ? `O adversário jogou ${ptSan(oppMove.san)} (imprecisão de ${(oppLoss / 100).toFixed(1).replace('.', ',')} peões; melhor era ${uciToPtSan(oppBeforeFen, choice.best?.uci)}).`
          : `O adversário respondeu com ${ptSan(oppMove.san)}. ${oppReasoning.hint}`
    };
    state.oppRecords.push(oppRec);
    state.oppLastBadge = null;
    state.busy = false;

    setEngineStatus('Stockfish 17.1 pronto');

    if (checkAndFinishOpponentMatch()) return;

    // Show Socratic reasoning hint for the opponent's move in #coach-card
    // (#player-feedback-card remains intact above with the full explanation of the player's move!)
    if (state.oppLevel === 'mestre') {
      setCoachCard({
        label: 'RESPOSTA DO ADVERSÁRIO · MESTRE',
        title: `Adversário jogou ${ptSan(oppMove.san)}`,
        body: 'Nível Mestre: dicas desativadas durante a partida. Avalie a resposta por conta própria e jogue!',
        tone: 'info'
      });
    } else {
      setCoachCard({
        label: 'RESPOSTA DO ADVERSÁRIO · RACIOCINE',
        title: oppReasoning.title,
        body: oppReasoning.hint,
        tone: oppReasoning.qualityKind === 'bom' ? 'bom' : 'info',
        pill: oppReasoning.qualityTag,
        pillKind: oppReasoning.qualityKind
      });
    }

    renderBoardAndChrome();
    refreshPlayerNextHint(token);
  } catch (err) {
    state.busy = false;
    setEngineStatus('Erro temporário no motor');
    renderBoardAndChrome();
  }
}

function checkAndFinishOpponentMatch() {
  const g = state.oppGame;
  if (!g.isGameOver()) return false;

  state.busy = false;
  let code = 'empate';
  let title = 'Empate!';
  let reason = 'A partida terminou empatada.';

  if (g.isCheckmate()) {
    const winner = g.turn() === 'w' ? 'b' : 'w';
    if (winner === state.oppPlayerColor) {
      code = 'vitoria';
      title = 'Vitória por Xeque-mate!';
      reason = 'Você aplicou xeque-mate ao adversário.';
      sfx.victory();
    } else {
      code = 'derrota';
      title = 'Derrota por Xeque-mate';
      reason = 'O adversário encerrou a partida com xeque-mate.';
      sfx.error();
    }
  } else {
    sfx.draw();
    if (g.isStalemate()) reason = 'Empate por rei afogado (sem lances legais).';
    else if (g.isThreefoldRepetition()) reason = 'Empate por repetição tripla de posição.';
    else if (g.isInsufficientMaterial()) reason = 'Empate por material insuficiente para mate.';
    else reason = 'Empate pela regra dos 50 lances.';
  }

  enterPostGameReview({ code, title, reason });
  return true;
}

async function handleOfferDraw() {
  if (state.busy || state.oppPhase !== 'play') return;
  const token = state.sessionToken;
  state.busy = true;
  setEngineStatus('Adversário avaliando proposta de empate...');
  renderBoardAndChrome();

  try {
    const res = await engine.analyze(state.oppGame.fen(), { depth: 10, multiPV: 1 });
    if (state.sessionToken !== token || state.mode !== 'opponent') return;
    state.busy = false;
    setEngineStatus('Stockfish 17.1 pronto');

    const turn = state.oppGame.turn();
    const flip = state.oppPlayerColor === turn ? 1 : -1;
    const playerCp = res.best ? scoreToCp(res.best) * flip : 0;

    if (playerCp >= -65) {
      sfx.draw();
      enterPostGameReview({
        code: 'empate',
        title: 'Empate por Acordo!',
        reason: 'O adversário aceitou o empate diante do equilíbrio da posição.'
      });
    } else {
      setCoachCard({
        label: 'PROPOSTA DE EMPATE RECUSADA',
        title: 'O adversário recusou o empate',
        body: 'O Stockfish vê vantagem para o lado dele nesta posição e quer continuar jogando. Mantenha a defesa ativa ou busque contra-jogo!',
        tone: 'okay',
        pill: 'Jogo segue',
        pillKind: 'okay'
      });
      renderBoardAndChrome();
    }
  } catch {
    state.busy = false;
    setEngineStatus('Stockfish 17.1 pronto');
    renderBoardAndChrome();
  }
}

function handleFinishAndReview() {
  if (state.oppPhase !== 'play') return;
  nextSession();
  enterPostGameReview({
    code: 'encerrada',
    title: 'Partida Encerrada para Revisão',
    reason: state.oppRecords.length
      ? 'Revise cada lance abaixo com o Stockfish 17.1 para identificar acertos e momentos críticos.'
      : 'Você encerrou a posição antes de fazer lances. Sorteie uma nova situação ou jogue esta posição!'
  });
}

// ============================================================================
// POST-GAME REVIEW ENGINE
// ============================================================================
function enterPostGameReview(outcome) {
  state.oppPhase = 'review';
  state.oppOutcome = outcome;
  state.busy = false;
  state.selected = null;
  state.reviewCursor = state.oppRecords.length;

  $('match-controls-card').hidden = true;
  $('player-feedback-card').hidden = true;
  $('coach-card').hidden = true;
  $('next-hint-card').hidden = true;
  $('review-summary-card').hidden = false;
  $('review-nav').hidden = false;

  const summary = computeReviewSummary(state.oppRecords, state.oppPlayerColor);

  $('review-outcome-title').textContent = outcome.title;
  const predKind = state.oppPrediction?.kind;
  let vsText = '';
  if (outcome.code === 'vitoria') vsText = predKind === 'vitoria' ? 'Cumpriu a previsão de Vitória! 🏆' : 'Superou a previsão de Empate! 🌟';
  else if (outcome.code === 'empate') vsText = predKind === 'empate' || predKind === 'defesa' ? 'Dentro da previsão de Empate ✓' : 'Previsão era Vitória';
  else if (outcome.code === 'derrota') vsText = 'Revise os momentos críticos';
  else vsText = 'Modo Revisão';
  $('review-vs-pred').textContent = vsText;

  $('acc-player').textContent = state.oppRecords.length ? `${summary.playerAccuracy}%` : '--';
  $('acc-opp').textContent = state.oppRecords.length ? `${summary.oppAccuracy}%` : '--';
  $('cnt-bom').textContent = String(summary.counts.bom);
  $('cnt-okay').textContent = String(summary.counts.okay);
  $('cnt-ruim').textContent = String(summary.counts.ruim);
  $('cnt-erro').textContent = String(summary.counts.erro);

  $('rev-critical').disabled = summary.criticalIndices.length === 0;
  $('rev-critical').onclick = () => {
    if (!summary.criticalIndices.length) return;
    const nextCrit = summary.criticalIndices.find((idx) => idx + 1 > state.reviewCursor);
    const target = nextCrit !== undefined ? nextCrit + 1 : summary.criticalIndices[0] + 1;
    goToReviewPly(target);
  };

  renderEvalChart();
  goToReviewPly(state.reviewCursor);
}

function goToReviewPly(ply) {
  const maxPly = state.oppRecords.length;
  state.reviewCursor = Math.max(0, Math.min(maxPly, ply));

  $('rev-counter').textContent = `Lance ${state.reviewCursor} / ${maxPly}`;
  $('rev-start').disabled = state.reviewCursor === 0;
  $('rev-prev').disabled = state.reviewCursor === 0;
  $('rev-next').disabled = state.reviewCursor === maxPly;
  $('rev-end').disabled = state.reviewCursor === maxPly;

  const whiteCp =
    state.reviewCursor === 0
      ? state.oppInitialWhiteCp
      : state.oppRecords[state.reviewCursor - 1].whiteCpAfter;
  updateEvalBar(whiteCp, true);

  const detailEl = $('review-move-detail');
  if (state.reviewCursor === 0) {
    detailEl.innerHTML = `<strong>Posição Inicial Situacional</strong>${state.oppOutcome?.reason || ''} Use as setas (◀ ▶ ou teclado ← →) para revisar lance a lance.`;
  } else {
    const rec = state.oppRecords[state.reviewCursor - 1];
    const who = rec.color === state.oppPlayerColor ? 'Você' : 'Adversário';
    const alt =
      rec.bestSan && rec.bestUci !== rec.lan && (rec.lossCp || 0) > 15
        ? `<br><strong>Melhor opção (seta verde):</strong> ${uciToPtSan(rec.beforeFen, rec.bestUci)}`
        : '';
    detailEl.innerHTML = `<strong>Lance ${rec.moveNumber} · ${who}: ${ptSan(rec.san)} (${rec.badge})</strong>${localizeProseNotation(rec.reviewText)}${alt}`;
  }

  renderEvalChart();
  renderBoardAndChrome();
}

function renderEvalChart() {
  const container = $('eval-chart');
  const points = [state.oppInitialWhiteCp, ...state.oppRecords.map((r) => r.whiteCpAfter ?? 0)];
  const w = 360;
  const h = 90;
  const mid = h / 2;

  const toY = (cp) => {
    const clamped = Math.max(-700, Math.min(700, cp || 0));
    return mid - (clamped / 700) * (mid - 6);
  };

  const stepX = points.length > 1 ? w / (points.length - 1) : w;
  const coords = points.map((cp, i) => [i * stepX, toY(cp)]);
  const linePath = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${w} ${mid} L 0 ${mid} Z`;
  const [curX, curY] = coords[Math.min(state.reviewCursor, coords.length - 1)] || [0, mid];

  // Mark critical mistake dots
  const dots = state.oppRecords
    .map((rec, idx) => {
      if (rec.color !== state.oppPlayerColor) return '';
      if (rec.grade !== 'ruim' && rec.grade !== 'erro') return '';
      const [x, y] = coords[idx + 1];
      const fill = rec.grade === 'erro' ? '#9c1a2a' : '#c4432b';
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${fill}" stroke="#fff" stroke-width="1"/>`;
    })
    .join('');

  const isDark = document.documentElement.dataset.theme === 'dark';
  const topBg = isDark ? '#1a2c25' : '#ffffff';
  const botBg = isDark ? '#111d18' : '#dde4dc';
  const lineCol = isDark ? '#6bd3a0' : '#173e33';
  const areaCol = isDark ? 'rgba(107, 211, 160, 0.22)' : 'rgba(23, 62, 51, 0.22)';
  const midCol = isDark ? '#3a5549' : '#9fb0a2';

  container.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <rect x="0" y="0" width="${w}" height="${mid}" fill="${topBg}"/>
    <rect x="0" y="${mid}" width="${w}" height="${mid}" fill="${botBg}"/>
    <line x1="0" y1="${mid}" x2="${w}" y2="${mid}" stroke="${midCol}" stroke-dasharray="3 3" stroke-width="1"/>
    <path d="${areaPath}" fill="${areaCol}"/>
    <path d="${linePath}" fill="none" stroke="${lineCol}" stroke-width="2.2" stroke-linejoin="round"/>
    ${dots}
    <line x1="${curX.toFixed(1)}" y1="0" x2="${curX.toFixed(1)}" y2="${h}" stroke="#e0ad42" stroke-width="2"/>
    <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="4.5" fill="#e0ad42" stroke="#fff" stroke-width="1.5"/>
  </svg>`;

  container.onclick = (e) => {
    const rect = container.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (points.length - 1));
    goToReviewPly(idx);
  };
}

// ============================================================================
// Mode Switching & Top Controls
// ============================================================================
function switchMode(newMode) {
  if (
    state.mode === newMode &&
    ((newMode === 'classics' && state.classicPlay) ||
      (newMode === 'opponent' && state.oppTemplate) ||
      (newMode === 'basics' && $('basics-view').dataset.mounted === 'true'))
  ) {
    return;
  }
  state.mode = newMode;

  $('tab-classics').classList.toggle('active', newMode === 'classics');
  $('tab-classics').setAttribute('aria-selected', String(newMode === 'classics'));
  $('tab-opponent').classList.toggle('active', newMode === 'opponent');
  $('tab-opponent').setAttribute('aria-selected', String(newMode === 'opponent'));
  $('tab-basics').classList.toggle('active', newMode === 'basics');
  $('tab-basics').setAttribute('aria-selected', String(newMode === 'basics'));

  const controls = $('head-controls');
  controls.replaceChildren();

  const isBasics = newMode === 'basics';
  $('arena').hidden = isBasics;
  $('basics-view').hidden = !isBasics;

  if (isBasics) {
    $('page-title').textContent = 'Conceitos Básicos de Xadrez';
    $('page-subtitle').textContent =
      'Domine o movimento e valor das peças, entenda a notação algébrica sem confusão, explore coordenadas e revise regras especiais do Xadrez Básico.';

    const btnToClassics = document.createElement('button');
    btnToClassics.className = 'primary-btn';
    btnToClassics.textContent = '🎓 Praticar Jogadas Clássicas';
    btnToClassics.onclick = () => switchMode('classics');

    const btnToOpp = document.createElement('button');
    btnToOpp.className = 'secondary-btn';
    btnToOpp.textContent = '⚔️ Enfrentar Adversário';
    btnToOpp.onclick = () => switchMode('opponent');

    controls.append(btnToOpp, btnToClassics);
    mountBasicsView($('basics-view'));
    return;
  }

  if (newMode === 'classics') {
    $('page-title').textContent = 'Treino de Jogadas Clássicas';
    $('page-subtitle').textContent =
      'Sorteie uma abertura, combinação tática, partida imortal ou final clássico e desenvolva cada lance no tabuleiro.';
    $('catalog-card').hidden = false;
    $('drill-progress-wrap').hidden = false;
    $('prediction-box').hidden = true;
    $('match-controls-card').hidden = true;
    $('player-feedback-card').hidden = true;
    $('next-hint-card').hidden = true;
    $('review-summary-card').hidden = true;
    $('review-nav').hidden = true;
    $('coach-card').hidden = false;

    const btnRandom = document.createElement('button');
    btnRandom.className = 'primary-btn';
    btnRandom.id = 'btn-random-classic';
    btnRandom.textContent = '🎲 Sortear Jogada';
    btnRandom.onclick = () => drawRandomClassic(true);

    const btnRestart = document.createElement('button');
    btnRestart.className = 'secondary-btn';
    btnRestart.textContent = '↺ Reiniciar jogada';
    btnRestart.onclick = () => state.classicPlay && loadClassicPlay(state.classicPlay);

    controls.append(btnRestart, btnRandom);

    if (state.classicPlay) {
      loadClassicPlay(state.classicPlay);
    } else {
      drawRandomClassic(false);
    }
  } else {
    $('page-title').textContent = 'Modo Adversário Situacional';
    $('page-subtitle').textContent =
      'Posições realistas derivadas de jogadas clássicas contra o Stockfish — com previsão de Vitória ou Empate, dicas a cada lance e revisão pós-partida.';
    $('catalog-card').hidden = true;
    $('drill-progress-wrap').hidden = true;

    const btnNewSit = document.createElement('button');
    btnNewSit.className = 'primary-btn';
    btnNewSit.id = 'btn-new-situation';
    btnNewSit.textContent = '🎲 Nova Situação';
    btnNewSit.onclick = () => startNewSituationalMatch(false);

    const btnRetry = document.createElement('button');
    btnRetry.className = 'secondary-btn';
    btnRetry.textContent = '↺ Rejogar posição';
    btnRetry.onclick = () => startNewSituationalMatch(true);

    controls.append(btnRetry, btnNewSit);

    startNewSituationalMatch(false);
  }
}

// ============================================================================
// Wire Static Listeners & Initialize
// ============================================================================
$('tab-classics').onclick = () => switchMode('classics');
$('tab-opponent').onclick = () => switchMode('opponent');
$('tab-basics').onclick = () => switchMode('basics');

const notationSel = $('notation-select');
notationSel.value = getNotationStyle();
notationSel.onchange = (e) => {
  const nextStyle = e.target.value;
  setNotationStyle(nextStyle);
  try { localStorage.setItem(NOTATION_KEY, nextStyle); } catch {}
  if (state.mode === 'classics') {
    updateClassicMissionUI();
    if (state.lastCoachSpec) setCoachCard(state.lastCoachSpec);
    renderBoardAndChrome();
  } else if (state.mode === 'opponent') {
    if (state.oppPhase === 'review') {
      goToReviewPly(state.reviewCursor);
    } else {
      if (state.lastPlayerFeedbackSpec) setPlayerFeedbackCard(state.lastPlayerFeedbackSpec);
      if (state.lastCoachSpec) setCoachCard(state.lastCoachSpec);
      renderNextMoveHintUI();
      renderBoardAndChrome();
    }
  }
};

$('btn-flip').onclick = () => {
  state.flipped = !state.flipped;
  if (state.mode === 'opponent' && state.oppPhase === 'review') {
    const whiteCp =
      state.reviewCursor === 0
        ? state.oppInitialWhiteCp
        : state.oppRecords[state.reviewCursor - 1].whiteCpAfter;
    updateEvalBar(whiteCp, true);
  }
  renderBoardAndChrome();
};

function syncThemeButton() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const btn = $('toggle-theme');
  btn.textContent = isDark ? '☀️' : '🌙';
  btn.title = isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro';
  btn.setAttribute('aria-pressed', String(isDark));
}

syncThemeButton();
$('toggle-theme').onclick = () => {
  const nextDark = document.documentElement.dataset.theme !== 'dark';
  if (nextDark) document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  try { localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light'); } catch {}
  syncThemeButton();
  if (state.mode === 'opponent' && state.oppPhase === 'review') {
    renderEvalChart();
  }
};

$('toggle-sound').onclick = () => {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  $('toggle-sound').textContent = next ? '🔊' : '🔇';
  $('toggle-sound').setAttribute('aria-pressed', String(next));
};

$('btn-load-selected').onclick = () => {
  const id = $('play-selector').value;
  const play = CLASSICS.find((p) => p.id === id);
  if (play) loadClassicPlay(play);
};

$('play-selector').onchange = () => {
  const id = $('play-selector').value;
  const play = CLASSICS.find((p) => p.id === id);
  if (play) loadClassicPlay(play);
};

$('opp-level').value = state.oppLevel;
$('opp-level').onchange = (e) => {
  state.oppLevel = e.target.value;
  state.oppRevealOptionalArrow = false;
  if (state.mode === 'opponent' && state.oppPhase === 'play') {
    if (state.oppLevel !== 'mestre' && !state.oppHintLines && !state.busy) {
      refreshPlayerNextHint(state.sessionToken);
    } else {
      renderNextMoveHintUI();
      renderBoardAndChrome();
    }
  }
};

$('btn-offer-draw').onclick = handleOfferDraw;
$('btn-finish-review').onclick = handleFinishAndReview;

$('rev-start').onclick = () => goToReviewPly(0);
$('rev-prev').onclick = () => goToReviewPly(state.reviewCursor - 1);
$('rev-next').onclick = () => goToReviewPly(state.reviewCursor + 1);
$('rev-end').onclick = () => goToReviewPly(state.oppRecords.length);

$('btn-review-new').onclick = () => startNewSituationalMatch(false);
$('btn-review-rematch').onclick = () => startNewSituationalMatch(true);

window.addEventListener('keydown', (e) => {
  if (state.mode === 'opponent' && state.oppPhase === 'review') {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToReviewPly(state.reviewCursor - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToReviewPly(state.reviewCursor + 1);
    }
  }
});

// Boot!
updateMasteryPill();
renderCatalogUI();
switchMode('classics');
