import { Chess } from '../vendor/chess.mjs';
import { scoreToCp } from './engine.mjs';

export const PIECE_NAMES = {
  p: 'peão',
  n: 'cavalo',
  b: 'bispo',
  r: 'torre',
  q: 'dama',
  k: 'rei'
};

export const PIECE_ARTICLES = {
  p: 'o peão',
  n: 'o cavalo',
  b: 'o bispo',
  r: 'a torre',
  q: 'a dama',
  k: 'o rei'
};

export const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

// Configurable notation style: 'pt' (R D T B C), 'fig' (♔♕♖♗♘), 'en' (K Q R B N)
let notationStyle = 'pt';

export function setNotationStyle(style) {
  if (['pt', 'fig', 'en'].includes(style)) notationStyle = style;
}

export function getNotationStyle() {
  return notationStyle;
}

export function ptSan(san, style = notationStyle) {
  if (!san) return '';
  if (style === 'en') return san;
  if (style === 'fig') {
    return san.replace(/[KQRBN]/g, (c) => ({ K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' })[c]);
  }
  return san.replace(/[KQRBN]/g, (c) => ({ K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' })[c]);
}

// Convert Portuguese algebraic notation inside prose explanations if user switched to 'fig' or 'en'
export function localizeProseNotation(text, style = notationStyle) {
  if (!text || style === 'pt') return text;
  const map =
    style === 'fig'
      ? { R: '♔', D: '♕', T: '♖', B: '♗', C: '♘' }
      : { R: 'K', D: 'Q', T: 'R', B: 'B', C: 'N' };
  // Matches standard algebraic tokens with a piece letter in PT (e.g., 1.Cf3, Tbg7#, Bxf7+, Re7, e8=D)
  return text
    .replace(/(^|[\s(.\u2026])([RDTBC])([a-h]?[1-8]?x?[a-h][1-8][+#!?]*)(?=$|[\s.,;:)!?])/g, (_, pre, p, rest) => `${pre}${map[p]}${rest}`)
    .replace(/=([DTBC])/g, (_, p) => `=${map[p]}`);
}

// Human-readable Portuguese decoder for any algebraic move (accepts PT, EN or Fig input!)
export function decodeNotation(raw) {
  const clean = (raw || '').trim().replace(/[!?]+/g, '');
  if (!clean) return null;

  const checkSuffix = clean.endsWith('#')
    ? ' dando xeque-mate!'
    : clean.endsWith('+')
      ? ' dando xeque.'
      : '.';
  const body = clean.replace(/[+#]+$/, '');

  if (body === 'O-O' || body === '0-0') {
    return {
      input: clean,
      parts: [{ token: 'O-O', desc: 'Roque curto (ala do rei: rei anda 2 casas para a direita e a torre salta por cima)' }],
      summary: `Roque curto${checkSuffix}`
    };
  }
  if (body === 'O-O-O' || body === '0-0-0') {
    return {
      input: clean,
      parts: [{ token: 'O-O-O', desc: 'Roque longo (ala da dama: rei anda 2 casas para a esquerda e a torre salta por cima)' }],
      summary: `Roque longo${checkSuffix}`
    };
  }

  // Accept PT (R D T B C), EN (K Q R B N — note: we treat R as Rei in PT context unless explicitly K/Q/N) or Fig
  const figToPt = { '♔': 'R', '♕': 'D', '♖': 'T', '♗': 'B', '♘': 'C', '♚': 'R', '♛': 'D', '♜': 'T', '♝': 'B', '♞': 'C' };
  const normalized = body.replace(/[♔♕♖♗♘♚♛♜♝♞]/g, (c) => figToPt[c]);

  const match = normalized.match(/^([RDTBCKQN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([DTBCQRN]))?$/);
  if (!match) return null;

  const [, pieceChar, disFile, disRank, capture, dest, promo] = match;
  const pieceMap = {
    R: 'Rei (em PT; atenção: em inglês R significa Torre!)',
    K: 'Rei (notação em inglês)',
    D: 'Dama',
    Q: 'Dama (notação em inglês)',
    T: 'Torre',
    B: 'Bispo',
    C: 'Cavalo',
    N: 'Cavalo (notação em inglês)'
  };
  const pieceShort = { R: 'O Rei', K: 'O Rei', D: 'A Dama', Q: 'A Dama', T: 'A Torre', B: 'O Bispo', C: 'O Cavalo', N: 'O Cavalo' };

  const parts = [];
  if (pieceChar) {
    parts.push({ token: pieceChar, desc: `Peça: ${pieceMap[pieceChar]}` });
  } else {
    parts.push({ token: '(sem letra)', desc: 'Peça: Peão (peões nunca levam letra maiúscula)' });
  }

  if (disFile && !pieceChar && capture) {
    parts.push({ token: disFile, desc: `Coluna de origem do peão (${disFile})` });
  } else if (disFile || disRank) {
    parts.push({
      token: `${disFile || ''}${disRank || ''}`,
      desc: `Desambiguação: especifica qual das duas peças iguais faz o lance (a que está em ${disFile || ''}${disRank || ''})`
    });
  }

  if (capture) {
    parts.push({ token: 'x', desc: 'Captura de uma peça adversária' });
  }

  parts.push({ token: dest, desc: `Casa de destino: coluna ${dest[0]}, fileira ${dest[1]}` });

  if (promo) {
    parts.push({ token: `=${promo}`, desc: `Promoção do peão para ${pieceMap[promo]}` });
  }
  if (clean.endsWith('#')) {
    parts.push({ token: '#', desc: 'Xeque-mate (fim de partida!)' });
  } else if (clean.endsWith('+')) {
    parts.push({ token: '+', desc: 'Xeque ao rei adversário' });
  }

  const actor = pieceChar ? pieceShort[pieceChar] : disFile ? `O peão da coluna ${disFile}` : 'O peão';
  const originText = pieceChar && (disFile || disRank) ? ` (de ${disFile || ''}${disRank || ''})` : '';
  const action = capture ? `captura na casa ${dest}` : `vai para a casa ${dest}`;
  const promoText = promo ? ` e promove a ${pieceShort[promo].replace(/^[OA] /, '')}` : '';

  return {
    input: clean,
    parts,
    summary: `${actor}${originText} ${action}${promoText}${checkSuffix}`
  };
}

export function uciToPtSan(fen, uci) {
  if (!uci || uci.length < 4) return '';
  try {
    const g = new Chess(fen);
    const m = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return m ? ptSan(m.san) : uci;
  } catch {
    return uci;
  }
}

export function illegalReason(game, from, to) {
  const piece = game.get(from);
  if (!piece) return 'Selecione uma peça da sua cor para mover.';
  const dx = to.charCodeAt(0) - from.charCodeAt(0);
  const dy = Number(to[1]) - Number(from[1]);
  const x = Math.abs(dx);
  const y = Math.abs(dy);
  const forward = piece.color === 'w' ? 1 : -1;
  const at = (i, j) => String.fromCharCode(from.charCodeAt(0) + i) + (Number(from[1]) + j);
  const blocked = (s) => `A peça em ${s} bloqueia o caminho até ${to}.`;

  if (piece.type === 'k' && x === 2 && !y) {
    const right = dx > 0 ? 'k' : 'q';
    const rights = game.fen().split(' ')[2];
    if (!rights.includes(piece.color === 'w' ? right.toUpperCase() : right)) {
      return 'O direito de rocar por esse lado já foi perdido.';
    }
    for (let i = 1; i <= (dx > 0 ? 2 : 3); i++) {
      const s = at(i * Math.sign(dx), 0);
      if (game.get(s)) return blocked(s);
    }
    return 'O roque exige que o rei não esteja em xeque e que as casas de passagem e destino estejam livres de ataque.';
  }

  if (piece.type === 'p') {
    if (!dx && game.get(to)) return 'O peão não captura para a frente — ele só captura uma casa na diagonal.';
    if (!dx && dy === 2 * forward) {
      if (from[1] !== (forward === 1 ? '2' : '7')) {
        return 'O avanço de duas casas só é permitido na casa inicial do peão.';
      }
      if (game.get(at(0, forward))) return blocked(at(0, forward));
    } else if (x === 1 && dy === forward) {
      if (!game.get(to)) return `O peão só avança na diagonal para capturar. Não há peça adversária em ${to}.`;
    } else if (dx || dy !== forward) {
      return 'O peão avança em linha reta para a frente e captura na diagonal.';
    }
  }

  if (piece.type === 'n' && x * y !== 2) return 'O cavalo se move em L (duas casas em uma direção e uma na perpendicular).';
  if (piece.type === 'b' && x !== y) return `O bispo só percorre diagonais; ${from} e ${to} estão em diagonais diferentes.`;
  if (piece.type === 'r' && x && y) return 'A torre se move apenas em linhas retas (mesma coluna ou fileira).';
  if (piece.type === 'q' && x && y && x !== y) return 'A dama percorre linhas retas ou diagonais sem mudar de direção.';
  if (piece.type === 'k' && Math.max(x, y) > 1) return 'O rei só pode andar uma casa por vez (exceto no roque).';

  if ('brq'.includes(piece.type)) {
    for (let i = 1; i < Math.max(x, y); i++) {
      const s = at(i * Math.sign(dx), i * Math.sign(dy));
      if (game.get(s)) return blocked(s);
    }
  }

  return game.isCheck()
    ? 'Seu rei está em xeque — esse lance não elimina a ameaça.'
    : 'Esse lance deixaria seu rei em xeque.';
}

// Mode 1: Explain why the player's 1st mistake deviated from the classic play
export function explainClassicMistake(attemptedMove, step, evalData) {
  const label = ptSan(attemptedMove.san);
  const parts = [];

  if (step.wrongExplain) {
    parts.push(step.wrongExplain);
  } else {
    parts.push(`${label} foge da ideia central desta jogada clássica.`);
  }

  if (evalData && evalData.best && evalData.played) {
    const loss = scoreToCp(evalData.best) - scoreToCp(evalData.played);
    if (evalData.played.kind === 'mate' && evalData.played.value < 0) {
      parts.push(`Além disso, após ${label}, o adversário teria uma sequência de mate forçado!`);
    } else if (loss >= 140) {
      const after = new Chess(attemptedMove.after);
      const replyUci = evalData.played.pv?.[1];
      let replyText = '';
      if (replyUci) {
        const rm = after.move({ from: replyUci.slice(0, 2), to: replyUci.slice(2, 4), promotion: replyUci[4] });
        if (rm) {
          replyText = ` (o adversário puniria com ${ptSan(rm.san)}${rm.captured ? `, capturando ${PIECE_ARTICLES[rm.captured]} em ${rm.to}` : ''})`;
        }
      }
      parts.push(
        `Na análise do Stockfish, ${label} perde cerca de ${(loss / 100).toFixed(1).replace('.', ',')} peões de vantagem${replyText}.`
      );
    } else if (loss >= 50) {
      parts.push(`Embora jogável, ${label} cede iniciativa em relação à linha clássica.`);
    }
  }

  return {
    title: `${label} não é o lance clássico — tente novamente!`,
    explanation: parts.join(' '),
    hint: step.hint || 'Releia o objetivo da posição e procure o lance mais ativo e fiel ao plano clássico.'
  };
}

// Mode 2: Classify a player's move into Bom / Okay / Ruim with inductive in-game hint
// AND rich post-game review commentary.
export function evaluatePlayerMove(move, evalData) {
  const label = ptSan(move.san);
  const best = evalData?.best;
  const played = evalData?.played;

  if (!best || !played) {
    return {
      grade: 'okay',
      badge: 'Okay',
      symbol: '!',
      lossCp: 0,
      bestUci: null,
      bestSan: null,
      inGameTitle: `${label} · Movimento Okay`,
      inGameHint: 'Lance registrado. Observe como o adversário vai reagir à sua escolha.',
      reviewText: `Você jogou ${label}.`
    };
  }

  const bestScore = scoreToCp(best);
  const playedScore = scoreToCp(played);
  const lossCp = Math.max(0, bestScore - playedScore);
  const bestSan = uciToPtSan(move.before, best.uci);
  const isExactBest = best.uci === move.lan;
  const isTopMove = isExactBest || lossCp <= 20;

  // Detect tactical/positional flavor of the player's move
  const after = new Chess(move.after);
  let moveFlavor = '';
  if (after.isCheckmate()) moveFlavor = 'Xeque-mate decisivo!';
  else if (after.isCheck()) moveFlavor = 'Você manteve a iniciativa com xeque.';
  else if (move.captured) moveFlavor = `Captura de ${PIECE_ARTICLES[move.captured]} em ${move.to}.`;
  else if (move.san === 'O-O' || move.san === 'O-O-O') moveFlavor = 'Você colocou seu rei em segurança e conectou as torres.';
  else if (['d4', 'd5', 'e4', 'e5', 'c4', 'c5'].includes(move.to)) moveFlavor = `Bom controle de casa central em ${move.to}.`;

  // Classification thresholds tailored for learning
  let grade = 'bom';
  let badge = 'Bom';
  let symbol = '✓';
  let inGameTitle = `${label} · Bom movimento!`;
  let inGameHint = '';
  let reviewText = '';

  if (played.kind === 'mate' && played.value < 0 && !(best.kind === 'mate' && best.value < 0)) {
    grade = 'erro';
    badge = 'Ruim';
    symbol = '??';
    inGameTitle = `${label} · Movimento Ruim!`;
    inGameHint = 'Cuidado! Esse lance deixou seu rei muito exposto — prepare-se para defender uma ameaça grave.';
    reviewText = `${label} permitiu sequência de mate ao adversário. A melhor continuação era ${bestSan}.`;
  } else if (lossCp <= 40 || isTopMove) {
    grade = 'bom';
    badge = 'Bom';
    symbol = '✓';
    inGameTitle = isTopMove ? `${label} · Ótimo movimento!` : `${label} · Bom movimento`;
    inGameHint = moveFlavor
      ? `${moveFlavor} Você seguiu uma das melhores ideias da posição.`
      : 'Você manteve a harmonia das suas peças e seguiu o plano sólido da posição.';
    reviewText = isExactBest
      ? `${label} foi a primeira escolha do Stockfish nesta posição!`
      : `${label} manteve avaliação equivalente à primeira opção do Stockfish (${bestSan}).`;
  } else if (lossCp <= 135) {
    grade = 'okay';
    badge = 'Okay';
    symbol = '?!';
    inGameTitle = `${label} · Movimento Okay`;
    const dropTxt = (lossCp / 100).toFixed(1).replace('.', ',');
    inGameHint = `${moveFlavor ? moveFlavor + ' ' : ''}Lance jogável, mas cedeu cerca de ${dropTxt} peões de precisão em relação à linha principal. Ainda há pleno jogo — observe como o adversário responde abaixo.`;
    reviewText = `${label} foi jogável, porém cedeu ${dropTxt} peões em relação a ${bestSan}.`;
  } else if (lossCp <= 280) {
    grade = 'ruim';
    badge = 'Ruim';
    symbol = '?';
    inGameTitle = `${label} · Movimento Ruim`;
    const dropTxt = (lossCp / 100).toFixed(1).replace('.', ',');
    inGameHint = `Esse lance perdeu cerca de ${dropTxt} peões de avaliação — deixou escapar uma continuação mais forte ou expôs alguma casa/peça. Observe abaixo como o adversário reagiu e use a Revisão Pós-Partida ao final para comparar com ${bestSan}.`;
    reviewText = `${label} foi um erro: perdeu ${dropTxt} peões. A alternativa recomendada era ${bestSan}.`;
  } else {
    grade = 'erro';
    badge = 'Ruim';
    symbol = '??';
    inGameTitle = `${label} · Movimento Ruim (Erro Grave)`;
    const dropTxt = (lossCp / 100).toFixed(1).replace('.', ',');
    const replyUci = played.pv?.[1];
    const replySan = replyUci ? uciToPtSan(move.after, replyUci) : '';
    inGameHint = `Cuidado! Esse lance custou cerca de ${dropTxt} peões de vantagem — deixou uma peça ou casa vital vulnerável. Veja abaixo a resposta do adversário para entender a punição e reorganizar sua defesa.`;
    reviewText = `${label} foi um erro grave (-${dropTxt} peões)${replySan ? `, permitindo ${replySan}` : ''}. O lance correto era ${bestSan}.`;
  }

  return {
    grade,
    badge,
    symbol,
    lossCp,
    bestUci: best.uci,
    bestSan,
    inGameTitle,
    inGameHint,
    reviewText
  };
}

// Helper: find squares of `targetColor` pieces attacked by `attackerColor`
function findAttackedPieces(chess, targetColor) {
  const attackerColor = targetColor === 'w' ? 'b' : 'w';
  const board = chess.board();
  const attacked = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cell = board[r][f];
      if (!cell || cell.color !== targetColor || cell.type === 'k') continue;
      const sq = 'abcdefgh'[f] + (8 - r);
      if (chess.isAttacked(sq, attackerColor)) {
        const defended = chess.isAttacked(sq, targetColor);
        attacked.push({ sq, type: cell.type, value: PIECE_VALUE[cell.type], defended });
      }
    }
  }
  return attacked;
}

// Mode 2: Generate a Socratic reasoning hint after the opponent (Stockfish) moves!
// Makes the player actively analyze what the opponent's move threatens or opens up.
export function explainOpponentMoveForReasoning(move, playerColor, oppEvalInfo = null) {
  const label = ptSan(move.san);
  const before = new Chess(move.before);
  const after = new Chess(move.after);
  const oppColor = move.color;

  const beforeAttacked = new Set(findAttackedPieces(before, playerColor).map((x) => x.sq));
  const afterAttacked = findAttackedPieces(after, playerColor);
  const newlyAttacked = afterAttacked.filter((x) => !beforeAttacked.has(x.sq));
  const hanging = afterAttacked.filter((x) => !x.defended);

  // Check if opponent made a noticeable inaccuracy/blunder (at beginner/club levels)
  const oppDrop = oppEvalInfo?.best && oppEvalInfo?.chosen
    ? scoreToCp(oppEvalInfo.best) - scoreToCp(oppEvalInfo.chosen)
    : 0;

  let qualityTag = 'Lance sólido do adversário';
  let qualityKind = 'okay';
  if (oppDrop >= 150) {
    qualityTag = 'Oportunidade! O adversário vacilou';
    qualityKind = 'bom';
  } else if (oppDrop >= 65) {
    qualityTag = 'Lance impreciso do adversário';
    qualityKind = 'okay';
  } else {
    qualityTag = 'Bom lance do adversário';
    qualityKind = 'neutro';
  }

  const questions = [];

  if (after.isCheckmate()) {
    return {
      qualityTag: 'Xeque-mate do adversário',
      qualityKind: 'ruim',
      title: `Adversário jogou ${label} · Xeque-mate`,
      hint: 'A partida terminou. Abra a Revisão Pós-Partida para estudar onde o jogo virou!'
    };
  }

  if (after.isCheck()) {
    questions.push(
      `O adversário jogou ${label} dando XEQUE! Antes de apenas fugir com o rei, avalie as três respostas possíveis: capturar a peça atacante, interpor uma peça ou mover o rei para uma casa ativa.`
    );
  } else if (oppDrop >= 150) {
    questions.push(
      `O adversário jogou ${label}, mas esse lance tem uma falha! Examine com calma: qual peça ou casa dele ficou desprotegida, ou qual golpe tático (garfo, cravada, ataque duplo) acabou de surgir?`
    );
  } else if (hanging.length) {
    const top = hanging.sort((a, b) => b.value - a.value)[0];
    questions.push(
      `Atenção a ${label}! Observe ${PIECE_ARTICLES[top.type]} em ${top.sq} — parece estar sob ataque e sem defesa suficiente. Você deve defender, recuar ou criar um contra-ataque mais forte?`
    );
  } else if (newlyAttacked.length) {
    const top = newlyAttacked.sort((a, b) => b.value - a.value)[0];
    questions.push(
      `Com ${label}, o adversário passou a mirar ${PIECE_ARTICLES[top.type]} em ${top.sq}. Pergunte-se: essa peça está bem protegida se houver troca, e qual outra casa ou diagonal esse lance acabou de ativar?`
    );
  } else if (move.captured) {
    questions.push(
      `O adversário capturou ${PIECE_ARTICLES[move.captured]} em ${move.to} (${label}). Antes de recapturar no automático, verifique: com qual peça recapturar melhora sua estrutura, ou existe um lance intermediário mais forte?`
    );
  } else if (move.san === 'O-O' || move.san === 'O-O-O') {
    questions.push(
      `O adversário fez o roque (${label}), protegendo o rei e ativando a torre. Pense: seu próprio rei já está seguro? Que coluna ou ala agora merece seu plano de ataque?`
    );
  } else if (move.piece === 'p') {
    questions.push(
      `O adversário avançou o peão (${label}). Todo avanço de peão ganha espaço, mas também deixa casas atrás dele sem defesa! Qual casa enfraqueceu no campo inimigo que suas peças podem ocupar?`
    );
  } else if (move.piece === 'r') {
    questions.push(
      `O adversário reposicionou a torre (${label}). Observe a coluna em que ela entrou — ela ameaça invadir a 7ª fileira ou apoiar uma ruptura de peão?`
    );
  } else {
    questions.push(
      `O adversário jogou ${label}, melhorando ${PIECE_ARTICLES[move.piece]}. Pare por um instante e pergunte: qual é a intenção dele no próximo lance se você não fizer nada?`
    );
  }

  return {
    qualityTag,
    qualityKind,
    title: `Adversário jogou ${label}`,
    hint: questions[0]
  };
}

// ============================================================================
// Deep Concrete Chess-Intent Analyzer for Natural Coaching Hints
// ============================================================================
function sqCoords(sq) {
  return [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];
}

function centerDist(sq) {
  const [f, r] = sqCoords(sq);
  return Math.abs(f - 3.5) + Math.abs(r - 3.5);
}

function getFilePawns(chess, fileIdx) {
  const board = chess.board();
  let w = 0;
  let b = 0;
  for (let r = 0; r < 8; r++) {
    const c = board[r][fileIdx];
    if (c?.type === 'p') {
      if (c.color === 'w') w++;
      else b++;
    }
  }
  return { w, b };
}

function materialBalance(chess, color) {
  let diff = 0;
  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell || cell.type === 'k') continue;
      const v = PIECE_VALUE[cell.type];
      diff += cell.color === color ? v : -v;
    }
  }
  return diff;
}

function isPassedPawn(chess, sq, color) {
  const [f, r] = sqCoords(sq);
  const opp = color === 'w' ? 'b' : 'w';
  const board = chess.board();
  for (let df = -1; df <= 1; df++) {
    const nf = f + df;
    if (nf < 0 || nf > 7) continue;
    if (color === 'w') {
      for (let nr = r + 1; nr < 8; nr++) {
        const c = board[7 - nr][nf];
        if (c && c.type === 'p' && c.color === opp) return false;
      }
    } else {
      for (let nr = r - 1; nr >= 0; nr--) {
        const c = board[7 - nr][nf];
        if (c && c.type === 'p' && c.color === opp) return false;
      }
    }
  }
  return true;
}

// Check if a square lies on an open/unblocked line (file, rank, or diagonal) with an enemy slider
function enemySliderAlignedWith(chess, sq, oppColor) {
  const [f, r] = sqCoords(sq);
  const board = chess.board();
  const dirs = [
    [1, 0, ['r', 'q'], 'fileira'],
    [-1, 0, ['r', 'q'], 'fileira'],
    [0, 1, ['r', 'q'], 'coluna'],
    [0, -1, ['r', 'q'], 'coluna'],
    [1, 1, ['b', 'q'], 'diagonal'],
    [1, -1, ['b', 'q'], 'diagonal'],
    [-1, 1, ['b', 'q'], 'diagonal'],
    [-1, -1, ['b', 'q'], 'diagonal']
  ];
  for (const [df, dr, types, lineName] of dirs) {
    let blockers = 0;
    for (let s = 1; s < 8; s++) {
      const nf = f + df * s;
      const nr = r + dr * s;
      if (nf < 0 || nf > 7 || nr < 0 || nr > 7) break;
      const c = board[7 - nr][nf];
      if (!c) continue;
      if (c.color === oppColor && types.includes(c.type)) {
        return { piece: c.type, sq: 'abcdefgh'[nf] + (nr + 1), lineName, direct: blockers === 0 };
      }
      blockers++;
      if (blockers >= 3) break;
    }
  }
  return null;
}

// Find friendly pieces that gained a defender or lost hanging status after our move
function findNewlyProtectedFriendly(before, after, playerColor, moveFrom, moveTo) {
  const beforeAttacked = findAttackedPieces(before, playerColor);
  const rescued = [];
  for (const item of beforeAttacked) {
    if (item.sq === moveFrom) continue; // moving piece itself handled separately
    const stillThere = after.get(item.sq);
    if (!stillThere || stillThere.color !== playerColor) continue;
    const wasUndef = !item.defended;
    const nowDef = after.isAttacked(item.sq, playerColor);
    if (wasUndef && nowDef) rescued.push(item);
  }
  return rescued;
}

// Count how many squares this piece reaches before vs after (on same board with turn adjusted)
function pieceMobilityAt(chess, sq, color) {
  const parts = chess.fen().split(' ');
  parts[1] = color;
  parts[3] = '-';
  try {
    const probe = new Chess(parts.join(' '));
    return probe.moves({ square: sq }).length;
  } catch {
    return 0;
  }
}

// Check if moving king creates luft or moves closer to enemy/friendly passed pawn
function findClosestPassedPawn(chess, sq) {
  const board = chess.board();
  let best = null;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const c = board[r][f];
      if (!c || c.type !== 'p') continue;
      const pSq = 'abcdefgh'[f] + (8 - r);
      if (!isPassedPawn(chess, pSq, c.color)) continue;
      const [kf, kr] = sqCoords(sq);
      const [pf, pr] = sqCoords(pSq);
      const d = Math.max(Math.abs(kf - pf), Math.abs(kr - pr));
      if (!best || d < best.dist) best = { sq: pSq, color: c.color, dist: d };
    }
  }
  return best;
}

// Inspect concrete chess intent behind the engine's best move and craft tailored, natural explanations
// for every level of the 6-tier difficulty ladder.
function analyzeMoveIntent(before, after, move, topLine) {
  const playerColor = before.turn();
  const oppColor = playerColor === 'w' ? 'b' : 'w';
  const san = ptSan(move.san);
  const pArt = PIECE_ARTICLES[move.piece];
  const pArtCap = pArt[0].toUpperCase() + pArt.slice(1);
  const pName = PIECE_NAMES[move.piece];

  const piecesCount = before.board().flat().filter(Boolean).length;
  const hasQueens = before.board().flat().some((c) => c?.type === 'q');
  const isEndgame = piecesCount <= 14 || !hasQueens;
  const backRank = playerColor === 'w' ? '1' : '8';
  const seventhRank = playerColor === 'w' ? '7' : '2';

  const hangingBefore = findAttackedPieces(before, playerColor).filter((x) => !x.defended);
  const hangingAfter = findAttackedPieces(after, playerColor).filter((x) => !x.defended);
  const movedOutOfDanger = hangingBefore.find((h) => h.sq === move.from && !hangingAfter.some((a) => a.sq === move.to));
  const newlyProtected = findNewlyProtectedFriendly(before, after, playerColor, move.from, move.to);

  const oppAttackedBefore = new Set(findAttackedPieces(before, oppColor).map((x) => x.sq));
  const oppAttackedAfter = findAttackedPieces(after, oppColor);
  const newlyAttackedOpp = oppAttackedAfter.filter((x) => !oppAttackedBefore.has(x.sq));
  const highValueThreat = newlyAttackedOpp
    .filter((x) => !x.defended || x.value > PIECE_VALUE[move.piece])
    .sort((a, b) => b.value - a.value)[0];

  const matDiff = materialBalance(before, playerColor);
  const mobBefore = pieceMobilityAt(before, move.from, playerColor);
  const mobAfter = pieceMobilityAt(after, move.to, playerColor);
  const [fromF] = sqCoords(move.from);
  const [toF] = sqCoords(move.to);

  // Return structured natural coaching texts for each specificity tier:
  // - full: Iniciante (exact move + WHY this piece & what it accomplishes)
  // - pieceAndGoal: Estudante & Intermediário (WHY this piece + concrete goal, NO destination square)
  // - problemOnly: Jogador de Clube (concrete board problem/opportunity, NO piece name, NO square of our piece)
  // - cueOnly: Avançado (short 1-line subtle nudge)

  // 1. Forced checkmate now or mate in 2-3
  if (after.isCheckmate()) {
    return {
      full: `${san} aplica xeque-mate imediato! O rei adversário não tem nenhuma casa de fuga nem defesa possível.`,
      pieceAndGoal: `${pArtCap} em ${move.from} tem o golpe final: o rei adversário está cercado e existe um xeque-mate imediato com esta peça!`,
      problemOnly: 'O rei adversário ficou completamente encurralado — procure a jogada decisiva que dá xeque-mate agora mesmo.',
      cueOnly: 'Há xeque-mate imediato na posição!'
    };
  }
  if (topLine.kind === 'mate' && topLine.value > 0 && topLine.value <= 4) {
    return {
      full: `${san} inicia uma sequência forçada de mate em ${topLine.value} lances, cortando as fugas do rei inimigo.`,
      pieceAndGoal: `${pArtCap} em ${move.from} abre uma rede de mate forçado — procure um lance forçado com esta peça que tire as fugas do rei adversário.`,
      problemOnly: 'O rei adversário está extremamente vulnerável: existe uma sequência forçada de xeque-mate em poucos lances.',
      cueOnly: 'Calcule lances forçados — há mate à vista!'
    };
  }

  // 2. Escaping check
  if (before.isCheck()) {
    const how = move.captured
      ? `capturando ${PIECE_ARTICLES[move.captured]} atacante em ${move.to}`
      : move.piece === 'k'
        ? `movendo o rei para uma casa segura (${move.to}) onde evita novos xeques`
        : `interpondo ${pArt} em ${move.to} para bloquear o ataque sem perder coordenação`;
    return {
      full: `Seu rei está em xeque; ${san} é a melhor resposta, ${how}.`,
      pieceAndGoal: `Para sair do xeque sem ceder iniciativa, a peça mais indicada agora é ${pArt} em ${move.from} — ${move.captured ? 'ela consegue eliminar o atacante' : move.piece === 'k' ? 'mover o próprio rei mantém suas outras peças livres' : 'ela bloqueia o xeque mantendo a posição firme'}.`,
      problemOnly: `Seu rei está em xeque. Compare as respostas legais: ${move.captured ? 'será possível capturar a peça atacante?' : 'avalie qual defesa mantém suas peças mais coordenadas e evita xeques seguidos.'}`,
      cueOnly: 'Seu rei está em xeque — escolha a defesa que mantém maior segurança e atividade.'
    };
  }

  // 3. Pawn promotion
  if (move.promotion) {
    return {
      full: `${san} promove o peão para ${PIECE_NAMES[move.promotion]} na última fileira, decidindo o equilíbrio material.`,
      pieceAndGoal: `${pArtCap} em ${move.from} chegou ao destino final — promova-o agora para transformar a vantagem em poder decisivo!`,
      problemOnly: 'Você tem um peão prestes a coroar — concretize a promoção antes que o adversário consiga bloqueá-la.',
      cueOnly: 'Fique atento à promoção na última fileira.'
    };
  }

  // 4. Castling
  if (move.san === 'O-O' || move.san === 'O-O-O') {
    const sideLabel = move.san === 'O-O' ? 'roque curto' : 'roque longo';
    return {
      full: `${san} (${sideLabel}) tira seu rei do centro vulnerável, protege-o atrás dos peões e traz imediatamente a torre para o jogo.`,
      pieceAndGoal: `É o momento ideal de mover o rei em ${move.from} junto com a torre: proteger o rei agora evita ataques centrais e conecta suas torres.`,
      problemOnly: 'Seu rei ainda está exposto no centro enquanto a posição se abre — vale priorizar a segurança do rei e ativar uma torre ao mesmo tempo.',
      cueOnly: 'Pense primeiro na segurança do seu rei e na conexão das torres.'
    };
  }

  // 5. Saving our own hanging piece
  if (movedOutOfDanger) {
    return {
      full: `${pArtCap} em ${move.from} estava atacado sem defesa suficiente. ${san} salva a peça${move.captured ? ` capturando ${PIECE_ARTICLES[move.captured]} em ${move.to}` : ` levando-a para uma casa segura (${move.to})`} sem perder material.`,
      pieceAndGoal: `Por que mexer ${pArt} em ${move.from}? Porque esta peça está sob ataque direto sem proteção suficiente — se você jogar outra peça, ela cai de graça! Leve-a para uma casa segura e ativa.`,
      problemOnly: 'Antes de pensar em ataque, confira sua defesa: há uma peça sua atacada e sem proteção suficiente que precisa ser salva agora.',
      cueOnly: 'Verifique a segurança das suas peças — há algo desprotegido.'
    };
  }

  // 6. Defending another attacked friendly piece with THIS piece
  if (newlyProtected.length) {
    const saved = newlyProtected.sort((a, b) => b.value - a.value)[0];
    return {
      full: `${PIECE_ARTICLES[saved.type][0].toUpperCase() + PIECE_ARTICLES[saved.type].slice(1)} em ${saved.sq} estava sob ameaça. ${san} defende ${saved.sq} de forma ativa sem precisar recuar sua peça atacada.`,
      pieceAndGoal: `Por que mover ${pArt} em ${move.from}? Porque ${PIECE_ARTICLES[saved.type]} em ${saved.sq} precisa de reforço defensivo — e esta peça consegue protegê-lo mantendo sua posição ativa.`,
      problemOnly: `Observe ${PIECE_ARTICLES[saved.type]} em ${saved.sq}: está pressionado pelo adversário. Em vez de recuar passivamente, veja como reforçar essa casa com outra peça.`,
      cueOnly: 'Há uma casa ou peça sua sob pressão que merece reforço defensivo.'
    };
  }

  // 7. Double attack / Fork!
  if (newlyAttackedOpp.length >= 2 && !move.captured) {
    const targets = newlyAttackedOpp.sort((a, b) => b.value - a.value).slice(0, 2);
    const tDesc = `${PIECE_ARTICLES[targets[0].type]} em ${targets[0].sq} e ${PIECE_ARTICLES[targets[1].type]} em ${targets[1].sq}`;
    return {
      full: `${san} cria um ataque duplo simultâneo sobre ${tDesc}, dificultando que o adversário defenda ambos ao mesmo tempo!`,
      pieceAndGoal: `Por que ${pArt} em ${move.from}? Porque esta peça consegue atacar dois alvos adversários ao mesmo tempo (incluindo ${PIECE_ARTICLES[targets[0].type]} em ${targets[0].sq}), criando um golpe tático difícil de defender!`,
      problemOnly: `Procure um ataque duplo: há duas peças adversárias alinhadas ou vulneráveis (observe ${targets[0].sq}) que podem ser ameaçadas no mesmo lance.`,
      cueOnly: 'Fique alerta — existe um ataque duplo (garfo) tático na posição!'
    };
  }

  // 8. Tactical or simplifying capture
  if (move.captured) {
    const capArt = PIECE_ARTICLES[move.captured];
    const capVal = PIECE_VALUE[move.captured];
    const myVal = PIECE_VALUE[move.piece];
    const targetUndef = !before.isAttacked(move.to, oppColor);
    const whyCapture = targetUndef
      ? `${capArt} em ${move.to} estava sem defesa — ganho limpo de material!`
      : capVal > myVal
        ? `você troca ${pArt} por uma peça mais valiosa (${capArt}), ganhando vantagem material.`
        : matDiff >= 2
          ? `como você já tem vantagem material, trocar ${capArt} simplifica a partida e reduz o contra-jogo inimigo.`
          : `elimina uma peça adversária ativa em ${move.to} e melhora a estrutura da sua posição.`;
    return {
      full: `${san} captura ${capArt} em ${move.to}${after.isCheck() ? ' com xeque' : ''}: ${whyCapture}`,
      pieceAndGoal: `Por que agir com ${pArt} em ${move.from}? Porque esta peça pode fazer uma captura vantajosa — ${whyCapture}`,
      problemOnly: targetUndef
        ? 'O adversário deixou uma peça vulnerável sem defesa suficiente — localize o alvo e ganhe material.'
        : matDiff >= 2
          ? 'Você já está em vantagem: avalie uma troca ou captura que simplifique o tabuleiro e neutralize o contra-jogo.'
          : 'Há uma tensão importante no tabuleiro — avalie se uma captura agora elimina uma peça ativa do adversário.',
      cueOnly: 'Examine as capturas disponíveis antes de fazer um lance calmo.'
    };
  }

  // 9. King moves — ALWAYS explain CONCRETE reason why the King (and not another piece)!
  if (move.piece === 'k') {
    const sliderBefore = enemySliderAlignedWith(before, move.from, oppColor);
    const sliderAfter = enemySliderAlignedWith(after, move.to, oppColor);
    const closerToCenter = centerDist(move.to) < centerDist(move.from);
    const passedBefore = findClosestPassedPawn(before, move.from);
    const passedAfter = findClosestPassedPawn(after, move.to);
    const movedCloserToPassed = passedBefore && passedAfter && passedAfter.sq === passedBefore.sq && passedAfter.dist < passedBefore.dist;

    if (sliderBefore && (!sliderAfter || sliderAfter.sq !== sliderBefore.sq)) {
      const threatPiece = PIECE_ARTICLES[sliderBefore.piece];
      return {
        full: `${san} tira seu rei da ${sliderBefore.lineName} onde ${threatPiece} adversário em ${sliderBefore.sq} criava ameaças táticas. Com o rei fora dessa linha, suas outras peças ficam livres de cravadas e xeques descobertos.`,
        pieceAndGoal: `Por que mexer o rei em ${move.from} e não outra peça? Porque ele está alinhado na mesma ${sliderBefore.lineName} que ${threatPiece} inimigo em ${sliderBefore.sq} — sair dessa linha previne xeques táticos e libera suas demais peças.`,
        problemOnly: `Observe a segurança do seu rei: há peças pesadas/bispos adversários mirando a mesma ${sliderBefore.lineName} dele. Resolver esse alinhamento agora evita surpresas táticas.`,
        cueOnly: 'Profilaxia: verifique se o seu rei está alinhado com alguma peça adversária.'
      };
    }

    if (movedCloserToPassed) {
      const owner = passedBefore.color === playerColor ? 'seu peão passado' : 'o peão passado adversário';
      const action = passedBefore.color === playerColor ? 'escoltá-lo até a promoção' : 'bloqueá-lo e impedi-lo de avançar';
      return {
        full: `${san} aproxima o rei de ${owner} em ${passedBefore.sq} para ${action}. Em finais assim, o rei é a peça decisiva!`,
        pieceAndGoal: `Por que mexer o rei em ${move.from} agora? Porque ${owner} em ${passedBefore.sq} decide a partida — aproximar o rei para ${action} vale mais do que qualquer lance lateral.`,
        problemOnly: `Atenção ao peão passado em ${passedBefore.sq}: aproximar forças para ${action} é a prioridade número um agora.`,
        cueOnly: 'O peão passado é o foco principal — aproxime sua defesa ou apoio.'
      };
    }

    if (isEndgame || closerToCenter) {
      return {
        full: `${san} centraliza o rei (${move.from} → ${move.to}). ${isEndgame ? 'Com poucas peças no tabuleiro, o rei deixa de precisar de abrigo e vira uma peça de ataque para controlar casas-chave e apoiar peões.' : 'Aproximar o rei protege casas sensíveis perto do roque e prepara a entrada no final.'}`,
        pieceAndGoal: `Por que escolher o rei em ${move.from} e não outra peça? ${isEndgame ? 'Porque neste final sem damas o rei parado na borda custa tempos preciosos — trazê-lo em direção ao centro ajuda a controlar casas críticas e disputar espaço.' : 'Porque tirar o rei da posição passiva reforça casas fracas próximas ao seu campo e evita futuras ameaças na última fileira.'}`,
        problemOnly: isEndgame
          ? 'Neste final, a atividade do rei costuma decidir tudo: trazer o rei da borda em direção à luta central é mais urgente do que manobras laterais.'
          : 'Vale melhorar a segurança e a posição do seu rei agora, reforçando as casas ao redor dele antes de abrir a posição.',
        cueOnly: isEndgame ? 'Em finais, ative o seu rei rumo ao centro.' : 'Considere um lance preventivo para melhorar a segurança do rei.'
      };
    }

    return {
      full: `${san} coloca seu rei em uma casa mais segura (${move.to}), afastando-o de possíveis xeques na 1ª/8ª fileira e deixando suas torres e peças livres para agir.`,
      pieceAndGoal: `Por que mover o rei em ${move.from} agora? É um lance profilático: tira o rei de uma casa vulnerável a xeques e evita que suas outras peças fiquem presas defendendo a última fileira.`,
      problemOnly: 'Antes de atacar, faça profilaxia: vale tirar o rei de uma casa sensível a xeques futuros para deixar suas peças mais soltas.',
      cueOnly: 'Pense em profilaxia e segurança do rei antes de avançar.'
    };
  }

  // 10. Check giving tempo
  if (after.isCheck()) {
    return {
      full: `${san} aplica xeque com ganho de tempo, forçando o rei adversário a responder enquanto você mantém a iniciativa.`,
      pieceAndGoal: `Por que escolher ${pArt} em ${move.from}? Porque esta peça consegue dar xeque imediatamente, tirando o conforto do rei inimigo e ganhando tempo para o seu plano.`,
      problemOnly: 'O rei adversário está exposto a xeques — procure um lance com xeque que ganhe tempo e mantenha a iniciativa.',
      cueOnly: 'Avalie lances com xeque para manter a iniciativa.'
    };
  }

  // 11. Rook invading 7th rank or taking an open/semi-open file
  if (move.piece === 'r') {
    const filePawns = getFilePawns(before, toF);
    const fromPawns = getFilePawns(before, fromF);
    const myCountTo = playerColor === 'w' ? filePawns.w : filePawns.b;
    const myCountFrom = playerColor === 'w' ? fromPawns.w : fromPawns.b;
    const oppCountTo = playerColor === 'w' ? filePawns.b : filePawns.w;

    if (move.to[1] === seventhRank) {
      return {
        full: `${san} invade a ${playerColor === 'w' ? '7ª' : '2ª'} fileira — um dos princípios mais fortes de Xadrez Básico! A torre corta o rei adversário e pressiona toda a fileira de peões.`,
        pieceAndGoal: `Por que usar ${pArt} em ${move.from}? Porque ela tem caminho livre para invadir a ${playerColor === 'w' ? '7ª' : '2ª'} fileira, paralisando o rei e atacando a base dos peões inimigos!`,
        problemOnly: `Há uma entrada poderosa na ${playerColor === 'w' ? '7ª' : '2ª'} horizontal adversária — invadir essa fileira cria pressão imediata sobre os peões inimigos.`,
        cueOnly: 'Procure invadir a penúltima fileira adversária.'
      };
    }

    if (myCountTo === 0 && (myCountFrom > 0 || toF !== fromF)) {
      const colName = 'abcdefgh'[toF];
      const fileType = oppCountTo === 0 ? 'totalmente aberta' : 'semi-aberta (mirando um peão adversário)';
      return {
        full: `${san} coloca sua torre na coluna ${colName}, que está ${fileType}. Assim ela sai de trás dos seus peões e passa a controlar toda a coluna!`,
        pieceAndGoal: `Por que mover ${pArt} em ${move.from}? Porque na coluna atual ela está travada; há uma coluna ${fileType} esperando para ser dominada por ela!`,
        problemOnly: `Existe uma coluna ${fileType} (coluna ${colName}) sem disputa — colocar uma peça pesada ali aumenta muito sua pressão posicional.`,
        cueOnly: 'Dispute as colunas abertas com suas peças pesadas.'
      };
    }
  }

  // 12. Developing a minor piece still on back rank
  if ((move.piece === 'n' || move.piece === 'b') && move.from[1] === backRank) {
    return {
      full: `${san} tira ${pArt} da casa inicial (${move.from}) para uma casa ativa (${move.to}), aumentando o controle central e aproximando o roque/conexão das torres.`,
      pieceAndGoal: `Por que mexer ${pArt} em ${move.from} e não outra peça já ativa? Porque esta peça ainda está adormecida na casa inicial — desenvolvê-la agora traz mais forças para a luta pelo centro!`,
      problemOnly: 'Você ainda tem peça menor parada na fileira inicial sem participar do jogo — complete o desenvolvimento antes de lançar ataques isolados.',
      cueOnly: 'Priorize o desenvolvimento das peças que ainda não saíram da base.'
    };
  }

  // 13. Creating a strong direct threat on an enemy piece
  if (highValueThreat) {
    const tArt = PIECE_ARTICLES[highValueThreat.type];
    return {
      full: `${san} ativa ${pArt} atacando diretamente ${tArt} adversário em ${highValueThreat.sq}, forçando o oponente a gastar um tempo se defendendo.`,
      pieceAndGoal: `Por que escolher ${pArt} em ${move.from}? Porque ela consegue criar uma ameaça direta sobre ${tArt} inimigo em ${highValueThreat.sq}, tomando a iniciativa da partida!`,
      problemOnly: `${tArt[0].toUpperCase() + tArt.slice(1)} adversário em ${highValueThreat.sq} está vulnerável — procure um lance ativo que pressione essa casa com ganho de tempo.`,
      cueOnly: 'Procure um lance ativo que crie uma ameaça concreta e tire o ritmo do adversário.'
    };
  }

  // 14. Pawn moves — passed pawn, luft, central control, or chain break
  if (move.piece === 'p') {
    const isPassed = isPassedPawn(after, move.to, playerColor);
    const inCenter = ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(move.to);
    const isLuft =
      ['g', 'h'].includes(move.from[0]) &&
      ((playerColor === 'w' && move.to[1] === '3') || (playerColor === 'b' && move.to[1] === '6')) &&
      before.get(playerColor === 'w' ? 'g1' : 'g8')?.type === 'k';

    if (isPassed) {
      return {
        full: `${san} empurra o seu peão passado! Peões passados devem avançar para obrigar as peças adversárias a ficarem presas bloqueando a promoção.`,
        pieceAndGoal: `Por que avançar ${pArt} em ${move.from}? Porque ele é um peão passado (sem peões inimigos à frente) — avançá-lo força o adversário à defensiva!`,
        problemOnly: 'Você possui um peão passado que pode ganhar terreno agora e amarrar a defesa adversária.',
        cueOnly: 'Valorize o avanço do seu peão passado.'
      };
    }

    if (isLuft) {
      return {
        full: `${san} cria uma casa de "respiro" (luft) para o seu rei rocado, eliminando o risco de levar mate de corredor na última fileira e controlando casas importantes na ala.`,
        pieceAndGoal: `Por que mover ${pArt} em ${move.from}? Porque abrir um respiro perto do seu rei previne mates de corredor e tira casas de invasão das peças inimigas.`,
        problemOnly: 'Seu rei está trancado atrás dos peões na última fileira — abrir uma casa de respiro traz segurança para suas torres atacarem livres.',
        cueOnly: 'Pense em segurança contra mate de corredor e controle de casas na ala do rei.'
      };
    }

    if (inCenter) {
      return {
        full: `${san} ocupa e fortalece o centro (${move.to}), abrindo linhas para seus bispos e restringindo o espaço das peças inimigas.`,
        pieceAndGoal: `Por que avançar ${pArt} em ${move.from}? Porque ele disputa diretamente o centro do tabuleiro, abrindo espaço para suas peças e incomodando a estrutura adversária.`,
        problemOnly: 'O centro está aberto à disputa — um avanço de peão central agora ganha espaço e libera suas peças.',
        cueOnly: 'Dispute o centro e ganhe espaço com seus peões.'
      };
    }

    return {
      full: `${san} ganha espaço com o peão, ajuda a fixar a estrutura adversária e prepara terreno para a manobra das suas peças.`,
      pieceAndGoal: `Por que mexer ${pArt} em ${move.from}? Porque avançá-lo ganha espaço útil e ajuda a limitar a mobilidade das peças inimigas nessa ala.`,
      problemOnly: 'Um avanço cuidadoso de peão agora melhora sua estrutura e restringe os planos do adversário.',
      cueOnly: 'Observe a estrutura de peões — um avanço bem calculado ganha espaço ou prepara uma ruptura.'
    };
  }

  // 15. Piece mobility / centralization improvement (concrete numbers, never empty fluff!)
  const closer = centerDist(move.to) < centerDist(move.from);
  const gainedMob = mobAfter - mobBefore;
  if (gainedMob >= 2 || closer) {
    const whyReason =
      gainedMob >= 2
        ? `em ${move.from} ela controla poucas casas (${mobBefore}), mas avançando passa a atuar sobre ${mobAfter} casas`
        : `em ${move.from} ela está distante da ação principal; trazê-la para mais perto do centro amplia seu alcance sobre ambos os flancos`;
    return {
      full: `${san} ativa ${pArt} (${move.from} → ${move.to}): ${whyReason}.`,
      pieceAndGoal: `Por que melhorar ${pArt} em ${move.from} e não outra peça? Porque ${whyReason} — é a peça que mais ganha força com um único lance agora!`,
      problemOnly: `Identifique qual das suas peças está mais passiva ou com pouco alcance agora — trazê-la para uma casa mais central amplia muito sua coordenação.`,
      cueOnly: 'Encontre sua peça menos ativa e leve-a para um posto mais influente.'
    };
  }

  // 16. Solid positional / preparatory move (inspect next move in PV if available)
  let pvPlan = '';
  if (topLine?.pv?.[2]) {
    try {
      const afterOpp = new Chess(after.fen());
      const oppReply = topLine.pv[1] && afterOpp.move({ from: topLine.pv[1].slice(0, 2), to: topLine.pv[1].slice(2, 4), promotion: topLine.pv[1][4] });
      if (oppReply) {
        const follow = afterOpp.move({ from: topLine.pv[2].slice(0, 2), to: topLine.pv[2].slice(2, 4), promotion: topLine.pv[2][4] });
        if (follow) {
          pvPlan = ` e prepara ideias ativas na sequência (como ${ptSan(follow.san)})`;
        }
      }
    } catch {}
  }

  return {
    full: `${san} consolida a harmonia da sua posição colocando ${pArt} em ${move.to}, reforçando casas-chave${pvPlan}.`,
    pieceAndGoal: `Por que escolher ${pArt} em ${move.from}? Porque reposicioná-la agora fortalece a coordenação com suas outras peças e prepara seu plano para os próximos lances sem criar fraquezas.`,
    problemOnly: 'A posição pede um lance posicional calmo para melhorar a coordenação das peças e preparar sua próxima ruptura.',
    cueOnly: 'Lance posicional: melhore a coordenação das peças antes de forçar a posição.'
  };
}

// Mode 2: Build graduated 6-tier next-move coaching hint for the player's turn!
//   'iniciante'     -> Exact suggested move + concrete WHY + board arrow + close alternative
//   'estudante'     -> Highlights origin piece on board + WHY this piece + goal (optional "Ver seta" button)
//   'intermediario' -> Names origin piece + WHY this piece + concrete goal (NO board highlight/arrow)
//   'clube'         -> Describes the concrete board problem/opportunity ONLY (NO piece name, NO highlight)
//   'avancado'      -> Short 1-line subtle strategic/tactical cue
//   'mestre'        -> No hints at all (pure match mode)
export function buildNextMoveHint(fen, lines, level = 'iniciante') {
  if (level === 'mestre') {
    return {
      level,
      enabled: false,
      badge: 'Sem dicas · Mestre',
      title: 'Modo Mestre — partida real sem dicas',
      body: 'Neste nível você joga 100% por conta própria. Ao encerrar a partida, a Revisão Pós-Partida mostrará todas as análises do Stockfish.',
      arrow: null,
      optionalArrow: null,
      focusSquare: null
    };
  }

  const top = lines?.[0];
  if (!top?.uci) {
    return {
      level,
      enabled: true,
      badge: 'Calculando...',
      title: 'Analisando a posição...',
      body: 'O Stockfish está avaliando as melhores ideias para sua próxima jogada.',
      arrow: null,
      optionalArrow: null,
      focusSquare: null
    };
  }

  const before = new Chess(fen);
  const after = new Chess(fen);
  const move = after.move({
    from: top.uci.slice(0, 2),
    to: top.uci.slice(2, 4),
    promotion: top.uci[4]
  });
  if (!move) return null;

  const intent = analyzeMoveIntent(before, after, move, top);
  const sanLabel = ptSan(move.san);
  const pieceName = PIECE_NAMES[move.piece];
  const pieceArt = PIECE_ARTICLES[move.piece];
  const baseArrow = { from: move.from, to: move.to, color: '#1f6f8b', opacity: 0.84 };

  // Optional 2nd alternative for Iniciante when close in evaluation
  let altNote = '';
  if (level === 'iniciante' && lines?.[1]?.uci && lines[1].uci !== top.uci) {
    const gap = scoreToCp(top) - scoreToCp(lines[1]);
    if (gap <= 55) {
      const altSan = uciToPtSan(fen, lines[1].uci);
      if (altSan) altNote = ` Alternativa equivalente: ${altSan}.`;
    }
  }

  if (level === 'iniciante') {
    return {
      level,
      enabled: true,
      badge: 'Guia completo · Iniciante',
      title: `Sugestão: ${sanLabel} (${pieceName} ${move.from} → ${move.to})`,
      body: intent.full + altNote,
      arrow: baseArrow,
      optionalArrow: null,
      focusSquare: null
    };
  }

  const inArticle = { p: 'no peão', n: 'no cavalo', b: 'no bispo', r: 'na torre', q: 'na dama', k: 'no rei' }[move.piece];

  if (level === 'estudante') {
    return {
      level,
      enabled: true,
      badge: 'Peça e objetivo · Estudante',
      title: `Foque ${inArticle} (${move.from})`,
      body: intent.pieceAndGoal,
      arrow: null,
      optionalArrow: baseArrow, // user can click "Revelar seta" if stuck!
      focusSquare: move.from
    };
  }

  if (level === 'intermediario') {
    return {
      level,
      enabled: true,
      badge: 'Qual peça e por quê · Intermediário',
      title: `Avalie ${pieceArt} em ${move.from}`,
      body: intent.pieceAndGoal,
      arrow: null,
      optionalArrow: null,
      focusSquare: null
    };
  }

  if (level === 'clube') {
    return {
      level,
      enabled: true,
      badge: 'Diagnóstico da posição · Clube',
      title: 'O que a posição pede agora',
      body: intent.problemOnly,
      arrow: null,
      optionalArrow: null,
      focusSquare: null
    };
  }

  // 'avancado'
  return {
    level,
    enabled: true,
    badge: 'Pista sutil · Avançado',
    title: 'Lembrete estratégico',
    body: intent.cueOnly,
    arrow: null,
    optionalArrow: null,
    focusSquare: null
  };
}

// Compute Post-Game Review summary statistics & accuracy score
export function computeReviewSummary(records, playerColor) {
  const playerMoves = records.filter((r) => r.color === playerColor);
  const oppMoves = records.filter((r) => r.color !== playerColor);

  const count = { bom: 0, okay: 0, ruim: 0, erro: 0 };
  for (const m of playerMoves) {
    if (m.grade && count[m.grade] !== undefined) count[m.grade]++;
  }

  const calcAccuracy = (list) => {
    if (!list.length) return 100;
    const total = list.reduce((acc, m) => {
      const loss = Math.min(600, Math.max(0, m.lossCp || 0));
      // Smooth exponential accuracy curve similar to modern chess platforms
      const moveAcc = 100 * Math.exp(-0.0038 * loss);
      return acc + moveAcc;
    }, 0);
    return Math.round(total / list.length);
  };

  // Identify critical turning points (worst player mistakes + biggest eval swings)
  const criticalIndices = [];
  records.forEach((rec, idx) => {
    if (rec.color === playerColor && (rec.grade === 'erro' || rec.grade === 'ruim')) {
      criticalIndices.push(idx);
    }
  });

  return {
    playerAccuracy: calcAccuracy(playerMoves),
    oppAccuracy: calcAccuracy(oppMoves),
    counts: count,
    totalPlayerMoves: playerMoves.length,
    criticalIndices
  };
}
