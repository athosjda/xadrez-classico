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

export function ptSan(san) {
  if (!san) return '';
  return san.replace(/[KQRBN]/g, (c) => ({ K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' })[c]);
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
    inGameHint =
      'Lance jogável que mantém a partida viva, mas havia uma opção um pouco mais ativa. Pense na próxima jogada em melhorar sua peça menos ativa ou aumentar a pressão no centro.';
    reviewText = `${label} foi jogável, porém cedeu ${(lossCp / 100).toFixed(1).replace('.', ',')} peões em relação a ${bestSan}.`;
  } else if (lossCp <= 280) {
    grade = 'ruim';
    badge = 'Ruim';
    symbol = '?';
    inGameTitle = `${label} · Movimento Ruim`;
    inGameHint =
      'Atenção! Esse lance criou uma pequena fraqueza ou deixou escapar uma oportunidade melhor. Observe atentamente a resposta do adversário!';
    reviewText = `${label} foi um erro: perdeu ${(lossCp / 100).toFixed(1).replace('.', ',')} peões. A alternativa recomendada era ${bestSan}.`;
  } else {
    grade = 'erro';
    badge = 'Ruim';
    symbol = '??';
    inGameTitle = `${label} · Movimento Ruim (Erro Grave)`;
    inGameHint =
      'Cuidado! Você deixou escapar uma grande chance ou expôs uma peça/casa importante. Fique alerta ao contra-ataque do adversário!';
    const replyUci = played.pv?.[1];
    const replySan = replyUci ? uciToPtSan(move.after, replyUci) : '';
    reviewText = `${label} foi um erro grave (-${(lossCp / 100).toFixed(1).replace('.', ',')} peões)${replySan ? `, permitindo ${replySan}` : ''}. O lance correto era ${bestSan}.`;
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
