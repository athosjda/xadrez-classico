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

// Mode 2: Build graduated next-move coaching hint for the player's turn!
// Scales smoothly by difficulty level:
//   'iniciante' -> Exact suggested move + clear "why" + board arrow + alternative if close
//   'clube'     -> Origin piece + strategic/tactical intention (no destination square or arrow)
//   'avancado'  -> Shallow 1-line strategic/tactical cue only (no piece, no square, no arrow)
//   'mestre'    -> No hints at all (pure match mode)
export function buildNextMoveHint(fen, lines, level = 'iniciante') {
  if (level === 'mestre') {
    return {
      level,
      enabled: false,
      badge: 'Sem dicas · Mestre',
      title: 'Modo Mestre — jogue por conta própria',
      body: 'Neste nível não há dicas durante a partida. Analise a posição livremente e revise todos os detalhes na Revisão Pós-Partida.',
      arrow: null,
      focusSquare: null
    };
  }

  const top = lines?.[0];
  if (!top?.uci) {
    return {
      level,
      enabled: true,
      badge: 'Calculando...',
      title: 'Preparando sugestão de próxima jogada...',
      body: 'O Stockfish está analisando a posição para montar a dica.',
      arrow: null,
      focusSquare: null
    };
  }

  const before = new Chess(fen);
  const playerColor = before.turn();
  const oppColor = playerColor === 'w' ? 'b' : 'w';
  const hangingBefore = findAttackedPieces(before, playerColor).filter((x) => !x.defended);

  const after = new Chess(fen);
  const move = after.move({
    from: top.uci.slice(0, 2),
    to: top.uci.slice(2, 4),
    promotion: top.uci[4]
  });
  if (!move) return null;

  const hangingAfter = findAttackedPieces(after, playerColor).filter((x) => !x.defended);
  const rescuedPiece = hangingBefore.find((h) => !hangingAfter.some((a) => a.sq === h.sq));
  const newlyThreatenedOpp = findAttackedPieces(after, oppColor).filter((x) => {
    const prev = findAttackedPieces(before, oppColor);
    return !prev.some((p) => p.sq === x.sq);
  });

  const sanLabel = ptSan(move.san);
  const pieceName = PIECE_NAMES[move.piece];
  const pieceArt = PIECE_ARTICLES[move.piece];
  const piecesOnBoard = before.board().flat().filter(Boolean).length;
  const isEndgame = piecesOnBoard <= 14;
  const backRank = playerColor === 'w' ? '1' : '8';
  const seventhRank = playerColor === 'w' ? '7' : '2';

  // Determine the clearest pedagogical reason behind the engine's top move
  let fullWhy = '';
  let clubIdea = '';
  let shallowCue = '';

  if (after.isCheckmate()) {
    fullWhy = `${sanLabel} encerra a partida imediatamente com xeque-mate!`;
    clubIdea = `Procure um lance decisivo com ${pieceArt} em ${move.from} — há xeque-mate imediato!`;
    shallowCue = 'Atenção máxima: existe um xeque-mate forçado nesta posição!';
  } else if (before.isCheck()) {
    fullWhy = `Seu rei está em xeque; ${sanLabel} elimina a ameaça da maneira mais segura e mantém suas peças coordenadas.`;
    clubIdea = `Saia do xeque usando ${pieceArt} (em ${move.from}) para manter a melhor coordenação defensiva.`;
    shallowCue = 'Seu rei está em xeque — compare fuga, captura ou bloqueio para não perder atividade.';
  } else if (move.promotion) {
    fullWhy = `${sanLabel} promove seu peão e garante vantagem material decisiva!`;
    clubIdea = `O momento chegou para ${pieceArt} em ${move.from}: transforme-o em uma peça forte na última fileira!`;
    shallowCue = 'Observe seus peões avançados — há uma chance concreta de promoção.';
  } else if (move.san === 'O-O' || move.san === 'O-O-O') {
    fullWhy = `${sanLabel} tira seu rei do centro, protege-o atrás dos peões e conecta sua torre ao jogo.`;
    clubIdea = 'É um ótimo momento para proteger o seu rei com um lance especial de desenvolvimento.';
    shallowCue = 'Priorize a segurança do seu rei e a conexão das torres.';
  } else if (rescuedPiece && rescuedPiece.sq === move.from) {
    fullWhy = `${pieceArt[0].toUpperCase() + pieceArt.slice(1)} em ${move.from} estava sob ataque sem defesa suficiente; ${sanLabel} coloca a peça em segurança mantendo boa atividade.`;
    clubIdea = `${pieceArt[0].toUpperCase() + pieceArt.slice(1)} em ${move.from} está vulnerável — leve essa peça para uma casa mais segura e ativa.`;
    shallowCue = 'Verifique se alguma peça sua está desprotegida antes de iniciar um ataque.';
  } else if (move.captured) {
    const capArt = PIECE_ARTICLES[move.captured];
    fullWhy = `${sanLabel} captura ${capArt} em ${move.to}${after.isCheck() ? ' com xeque' : ''}, ganhando material ou eliminando uma peça adversária importante.`;
    clubIdea = `Avalie uma captura favorável usando ${pieceArt} em ${move.from} para aliviar a pressão ou ganhar material.`;
    shallowCue = 'Procure uma captura tática ou troca favorável que melhore sua posição.';
  } else if (after.isCheck()) {
    fullWhy = `${sanLabel} aplica xeque, ganhando tempo e forçando o rei adversário a responder defensivamente.`;
    clubIdea = `Veja se ${pieceArt} em ${move.from} consegue ganhar tempo dando um xeque incômodo ao rei inimigo.`;
    shallowCue = 'Considere lances forçados (especialmente xeques) para manter a iniciativa.';
  } else if (move.piece === 'r' && move.to[1] === seventhRank) {
    fullWhy = `${sanLabel} infiltra sua torre na ${playerColor === 'w' ? '7ª' : '2ª'} horizontal, restringindo o rei adversário e atacando a base de peões.`;
    clubIdea = `Tente invadir o campo adversário com ${pieceArt} em ${move.from}, mirando a fileira dos peões inimigos.`;
    shallowCue = 'Busque invadir colunas abertas ou a penúltima fileira com suas peças pesadas.';
  } else if ((move.piece === 'n' || move.piece === 'b') && move.from[1] === backRank) {
    fullWhy = `${sanLabel} desenvolve ${pieceArt} para uma casa ativa, controlando casas importantes e acelerando o desenvolvimento.`;
    clubIdea = `Tire ${pieceArt} em ${move.from} da casa inicial para um posto mais ativo.`;
    shallowCue = 'Siga os princípios clássicos: desenvolva peças adormecidas e melhore sua atividade.';
  } else if (move.piece === 'k' && isEndgame) {
    fullWhy = `No final, o rei é uma peça de luta! ${sanLabel} aproxima seu rei da ação para apoiar seus peões ou conter o adversário.`;
    clubIdea = `Ative o seu rei (de ${move.from}) — nos finais ele deve participar diretamente da batalha!`;
    shallowCue = 'Em finais, a atividade do rei costuma ser o fator decisivo.';
  } else if (newlyThreatenedOpp.length) {
    const target = newlyThreatenedOpp.sort((a, b) => b.value - a.value)[0];
    fullWhy = `${sanLabel} cria pressão direta sobre ${PIECE_ARTICLES[target.type]} adversário em ${target.sq}, obrigando o oponente a se defender.`;
    clubIdea = `Use ${pieceArt} em ${move.from} para criar uma ameaça ativa contra uma peça ou peão do adversário.`;
    shallowCue = 'Procure um lance ativo que crie uma ameaça concreta e tire o conforto do oponente.';
  } else if (['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(move.to)) {
    fullWhy = `${sanLabel} fortalece sua presença no centro (${move.to}), ampliando o espaço e a mobilidade das suas peças.`;
    clubIdea = `Use ${pieceArt} em ${move.from} para disputar espaço e reforçar o controle do centro.`;
    shallowCue = 'Concentre-se na luta pelo centro e no ganho de espaço.';
  } else if (move.piece === 'p') {
    fullWhy = `${sanLabel} melhora sua estrutura de peões, ganhando espaço ou preparando uma ruptura importante.`;
    clubIdea = `Considere avançar ${pieceArt} de ${move.from} para ganhar espaço ou abrir linhas.`;
    shallowCue = 'Avalie um avanço de peão para ganhar espaço, fixar alvos ou preparar uma ruptura.';
  } else {
    fullWhy = `${sanLabel} reposiciona ${pieceArt} para uma casa mais harmoniosa (${move.to}), preparando seu plano para os próximos lances.`;
    clubIdea = `Reorganize ${pieceArt} em ${move.from} para uma casa onde participe mais do jogo.`;
    shallowCue = 'Identifique sua peça menos ativa e melhore sua colocação sem criar fraquezas.';
  }

  // Optional 2nd alternative for Iniciante when almost equal in strength
  let altNote = '';
  if (level === 'iniciante' && lines?.[1]?.uci && lines[1].uci !== top.uci) {
    const gap = scoreToCp(top) - scoreToCp(lines[1]);
    if (gap <= 55) {
      const altSan = uciToPtSan(fen, lines[1].uci);
      if (altSan) altNote = ` Outra boa opção equivalente seria ${altSan}.`;
    }
  }

  if (level === 'iniciante') {
    return {
      level,
      enabled: true,
      badge: 'Dica completa · Iniciante',
      title: `Próxima jogada sugerida: ${sanLabel} (${pieceName} ${move.from} → ${move.to})`,
      body: fullWhy + altNote,
      arrow: { from: move.from, to: move.to, color: '#1f6f8b', opacity: 0.82 },
      focusSquare: null
    };
  }

  if (level === 'clube') {
    return {
      level,
      enabled: true,
      badge: 'Dica moderada · Clube',
      title: `Olhe para ${pieceArt} em ${move.from}`,
      body: clubIdea,
      arrow: null,
      focusSquare: move.from
    };
  }

  // 'avancado'
  return {
    level,
    enabled: true,
    badge: 'Pista estratégica · Avançado',
    title: 'Pista para a próxima jogada',
    body: shallowCue,
    arrow: null,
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
