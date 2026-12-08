import { Chess } from '../vendor/chess.mjs';

// Situational scenarios inspired by classic plays from "Xadrez Básico" (Orfeu D'Agostini)
// and classical chess structures. Each scenario supports multiple thematic variants
// plus safe, legal procedural variations so the board reflects a realistic game situation
// rather than an exact memorized book diagram.

export const SITUATIONAL_TEMPLATES = [
  {
    id: 'sit-italiana-centro',
    classicRef: 'Abertura Italiana (Giuoco Piano) · Xadrez Básico, p. 332',
    theme: 'Luta pelo centro com bispos ativos',
    expectedOutcomeHint: 'empate',
    side: 'w',
    brief:
      'Estrutura inspirada na Abertura Italiana após trocas parciais no centro. Ambas as alas têm jogo vivo — dispute as colunas abertas e proteja bem o rei.',
    variants: [
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7 O-O O-O',
      'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 c3 d6 O-O O-O Bb3 a6 Nbd2 Ba7 h3 h6',
      'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 a6 Bb3 O-O Nbd2 Ba7'
    ],
    optionalBranches: [
      ['Re1 c6', 'Rfe1 c6', 'a4 c6'],
      ['a3 Be6', 'h3 Be6']
    ]
  },
  {
    id: 'sit-italiana-ataque-f7',
    classicRef: 'Ataque ao ponto f7 (Italiana / Dois Cavalos) · Xadrez Básico, p. 338',
    theme: 'Iniciativa sobre o rei não rocado',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Inspirada no Ataque Fegatello! O adversário atrasou o desenvolvimento e deixou f7 e o rei expostos. Converta sua vantagem de iniciativa em vitória!',
    variants: [
      'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nce7 d4 c6',
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Qe7 d4 exd4 O-O dxc3 Nxc3 d6 Nd5 Qd8'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-espanhola-meiojogo',
    classicRef: 'Abertura Espanhola (Ruy López) · Xadrez Básico, p. 346',
    theme: 'Manobra posicional e pressão no centro',
    expectedOutcomeHint: 'empate',
    side: 'w',
    brief:
      'Situação típica de meio-jogo da Ruy López: estruturas sólidas, planos sutis de manobra de cavalo e controle da coluna e.',
    variants: [
      'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7',
      'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8',
      'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-ataque-roque-grego',
    classicRef: 'Ataque ao Roque (Sacrifício Grego) · Xadrez Básico, p. 241',
    theme: 'Ataque direto ao roque sem defensor em f6',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Situação inspirada nos ataques ao roque de D\'Agostini: seu bispo mira h7, o centro está firme em e5 e o cavalo defensor adversário saiu de f6. Busque a vitória!',
    variants: [
      'd4 d5 e3 e6 Bd3 Nf6 Nd2 c5 c3 Nc6 f4 Bd6 Ngf3 O-O Ne5 Nd7 O-O f5',
      'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3 a6'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-gambito-dama-minoria',
    classicRef: 'Gambito da Dama — Ataque da Minoria · Xadrez Básico, p. 400',
    theme: 'Estrutura Carlsbad e pressão na ala da dama',
    expectedOutcomeHint: 'empate',
    side: 'w',
    brief:
      'Clássica estrutura de peões do Gambito da Dama (Variante das Trocas): avance os peões da ala da dama ou pressione o centro com precisão.',
    variants: [
      'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3 Nbd7 Qc2 O-O Nf3 Re8 O-O Nf8',
      'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-siciliana-assimetrica',
    classicRef: 'Defesa Siciliana (Dragão / Aberta) · Xadrez Básico, p. 388',
    theme: 'Contra-jogo dinâmico na coluna c e grande diagonal',
    expectedOutcomeHint: 'empate',
    side: 'b',
    brief:
      'Jogando de Pretas em uma Siciliana viva! O tabuleiro é assimétrico: use a coluna c aberta e seu bispo ativo para buscar contra-jogo.',
    variants: [
      'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3',
      'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Be2 e5 Nb3 Be7 O-O O-O Be3'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-francesa-cadeia',
    classicRef: 'Defesa Francesa — Pressão na Cadeia · Xadrez Básico, p. 374',
    theme: 'Contra-ataque na base d4',
    expectedOutcomeHint: 'empate',
    side: 'b',
    brief:
      'Jogando de Pretas com estrutura da Defesa Francesa. Lute contra o centro branco atacando d4 e buscando espaço na ala da dama.',
    variants: [
      'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O',
      'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-gambito-evans-iniciativa',
    classicRef: 'Gambito Evans — Fator Tempo · Xadrez Básico, p. 372',
    theme: 'Desenvolvimento esmagador sobre rei no centro',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Inspirada no Gambito Evans e na Partida da Ópera: suas peças já estão totalmente ativas enquanto o adversário atrasou o roque. Converta a iniciativa!',
    variants: [
      'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d6 cxd4 Bb6 Nc3 Na5 Bd3 Ne7',
      'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qd7 Nc3 c6 Bg5 b5 Nxb5 cxb5'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-peao-isolado',
    classicRef: 'O Peão Isolado da Dama · Xadrez Básico, Cap. V, p. 466',
    theme: 'Jogo de peças ao redor do peão isolado em d4',
    expectedOutcomeHint: 'empate',
    side: 'w',
    brief:
      'Tema central do Capítulo V de Xadrez Básico! Você possui um peão isolado em d4: em troca dessa debilidade no final, suas peças ganham postos ativos (como e5) e ataque no meio-jogo.',
    variants: [
      'd4 d5 c4 e6 Nc3 Nf6 Nf3 c5 cxd5 exd5 e3 Nc6 Be2 cxd4 exd4 Be7 O-O O-O',
      'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 O-O O-O Nc6'
    ],
    optionalBranches: []
  },
  {
    id: 'sit-bispo-bom-vs-mau',
    classicRef: 'Bispo Bom x Bispo Mau (Capablanca x Kostich) · Xadrez Básico, p. 515',
    theme: 'Superioridade posicional de peças menores',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Inspirada no Capítulo V (p. 515): os peões pretos estão fixados na cor do próprio bispo, prendendo-o! Explore as casas fracas e converta essa vantagem posicional em vitória.',
    fens: [
      '4k3/1p3pp1/p1p1pb1p/3p4/3P1P2/1P2P1P1/P3B1KP/8 w - - 0 1',
      '2r3k1/1p2bppp/p1p1p3/3pP3/3P4/1P2BN2/P4PPP/2R3K1 w - - 0 1',
      '6k1/pp3pp1/2p1pb1p/3p4/3P1P2/2N1P1P1/PP4KP/8 w - - 0 1'
    ]
  },
  {
    id: 'sit-torre-lucena-situacional',
    classicRef: 'Posição de Lucena Situacional · Xadrez Básico, Cap. II, p. 167',
    theme: 'Final de torres com peão passado avançado',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Situação real de final inspirada em Lucena! Você tem um peão passado bem apoiado e rei ativo — corte o rei inimigo e leve seu peão à promoção para vencer.',
    fens: [
      '2K5/2P2k2/8/8/8/8/3r4/1R6 w - - 0 1',
      '4K3/4P1k1/8/8/8/8/5r2/3R4 w - - 0 1',
      '3K4/3P2k1/8/8/1r6/8/8/2R5 w - - 0 1'
    ]
  },
  {
    id: 'sit-torre-philidor-empate',
    classicRef: 'Posição de Philidor Situacional · Xadrez Básico, Cap. II, p. 159',
    theme: 'Defesa técnica de final de torres para empate',
    expectedOutcomeHint: 'empate',
    side: 'b',
    brief:
      'Situação inspirada na Defesa de Philidor! Você está com um peão a menos no final de torres, mas a posição é tecnicamente empatada: corte o rei inimigo e dê xeques por trás quando o peão avançar!',
    fens: [
      '3k4/8/8/3PK3/8/8/1r6/6R1 b - - 0 1',
      '5k2/1R6/8/5PK1/8/8/2r5/8 b - - 0 1',
      '4k3/8/8/3KP3/8/8/r7/7R b - - 0 1'
    ]
  },
  {
    id: 'sit-par-de-bispos',
    classicRef: 'A Força do Par de Bispos · Xadrez Básico, Cap. V, p. 535',
    theme: 'Par de bispos em posição aberta',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Inspirada no Capítulo V (p. 535): em posição aberta, seus dois bispos cortam o tabuleiro inteiro contra cavalo e bispo inimigos. Abra diagonais e pressione ambas as alas!',
    fens: [
      'r4rk1/pp2qppp/2n1p3/3p4/3P4/2PB1N2/PP2QPPP/R1B2RK1 w - - 0 1',
      '3r2k1/pp3ppp/2n1p3/3p4/3P4/2PB1B2/PP3PPP/3R2K1 w - - 0 1',
      '2r3k1/pp2nppp/4p3/3p4/3P4/1PB2B2/P4PPP/2R3K1 w - - 0 1'
    ]
  },
  {
    id: 'sit-torres-setima',
    classicRef: 'Torres na Sétima Horizontal · Xadrez Básico, Cap. III, p. 265',
    theme: 'Invasão da 7ª fileira e ataque aos peões',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Inspirada no capítulo de Torres na 7ª Horizontal! Sua torre já domina a 7ª fileira paralisando as peças adversárias. Converta essa atividade em vantagem decisiva!',
    fens: [
      '2r3k1/p2R1ppp/1p6/8/8/5P2/PP4PP/3R2K1 w - - 0 1',
      '3r2k1/pp1R1ppp/8/2p5/8/4P3/PP3PPP/2R3K1 w - - 0 1',
      'r5k1/1p1R1ppp/p7/8/3P4/8/PP3PPP/4R1K1 w - - 0 1'
    ]
  },
  {
    id: 'sit-peao-passado-distante',
    classicRef: 'O Peão Passado Distante · Xadrez Básico, Cap. V, p. 498',
    theme: 'Distração do rei adversário no final de peões',
    expectedOutcomeHint: 'vitoria',
    side: 'w',
    brief:
      'Clássico tema do Capítulo V (p. 498)! Você tem maioria na ala da dama para criar um peão passado distante — distraia o rei preto e invada a ala do rei!',
    fens: [
      '8/5ppp/4k3/1p6/1P6/4K3/P4PPP/8 w - - 0 1',
      '8/p4ppp/4k3/8/1P6/P3K3/5PPP/8 w - - 0 1',
      '8/5ppp/3k4/8/P7/3K4/5PPP/8 w - - 0 1'
    ]
  },
  {
    id: 'sit-bispos-cores-opostas',
    classicRef: 'Finais de Bispos de Cores Opostas · Xadrez Básico, Cap. II, p. 201',
    theme: 'Tendência de empate com bispos de cores diferentes',
    expectedOutcomeHint: 'empate',
    side: 'b',
    brief:
      'Final clássico de bispos de cores opostas! Mesmo com um peão a menos, você pode construir um bloqueio nas casas da cor do seu bispo para segurar o empate técnico!',
    fens: [
      '8/5k2/4p1p1/3bP3/4KP2/2B5/6P1/8 b - - 0 1',
      '8/1p3k2/2b1p3/4P3/1P2K3/5B2/5P2/8 b - - 0 1',
      '8/6k1/5pb1/4p3/3KP1P1/3B4/8/8 b - - 0 1'
    ]
  }
];

// Pick a random element avoiding immediate repetition
function pickRandom(list, excludeId = null) {
  const pool = excludeId && list.length > 1 ? list.filter((x) => x.id !== excludeId) : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

// Apply 0–2 subtle, legal, non-blundering situational micro-variations (e.g. flank pawn nudge
// or symmetrical quiet development) ONLY when starting from move-sequence variants,
// so the board feels genuinely alive and situational on every draw.
function applySubtleSituationalDrift(game, playerSide) {
  // For opening/middlegame positions with plenty of material, optionally play 1 safe quiet pair
  // (only if it does not put anyone in check or drop material)
  const piecesCount = game.board().flat().filter(Boolean).length;
  if (piecesCount < 22) return; // Don't disturb delicate endgames

  const quietCandidate = (g) => {
    const moves = g.moves({ verbose: true }).filter((m) => {
      if (m.captured || m.promotion || m.san.includes('+')) return false;
      // Prefer calm positional moves: a3/h3/a6/h6, rook centralization, king/bishop/queen quiet steps
      if (m.piece === 'p' && ['a', 'h'].includes(m.from[0]) && Math.abs(Number(m.to[1]) - Number(m.from[1])) === 1) return true;
      if (m.piece === 'r' && ['c', 'd', 'e'].includes(m.to[0]) && (m.to[1] === '1' || m.to[1] === '8')) return true;
      return false;
    });
    if (!moves.length) return null;
    return moves[Math.floor(Math.random() * moves.length)];
  };

  // 65% chance to add 1 extra realistic quiet pair so repeated draws feel fresh
  if (Math.random() < 0.65 && game.turn() === playerSide) {
    const m1 = quietCandidate(game);
    if (m1) {
      game.move(m1);
      const m2 = quietCandidate(game);
      if (m2) {
        game.move(m2);
      } else {
        game.undo();
      }
    }
  }
}

export function generateSituationalPosition(excludeId = null) {
  const tpl = pickRandom(SITUATIONAL_TEMPLATES, excludeId);
  const game = new Chess();

  if (tpl.fens && tpl.fens.length) {
    const chosenFen = tpl.fens[Math.floor(Math.random() * tpl.fens.length)];
    game.load(chosenFen);
  } else if (tpl.variants && tpl.variants.length) {
    const line = tpl.variants[Math.floor(Math.random() * tpl.variants.length)];
    for (const san of line.split(/\s+/)) {
      game.move(san);
    }
    if (tpl.optionalBranches && tpl.optionalBranches.length && Math.random() < 0.55) {
      const branchGroup = tpl.optionalBranches[Math.floor(Math.random() * tpl.optionalBranches.length)];
      const branch = branchGroup[Math.floor(Math.random() * branchGroup.length)];
      const saved = game.fen();
      try {
        for (const san of branch.split(/\s+/)) {
          if (!game.move(san)) throw new Error('branch mismatch');
        }
      } catch {
        game.load(saved);
      }
    }
    applySubtleSituationalDrift(game, tpl.side);
  }

  return {
    template: tpl,
    side: tpl.side,
    fen: game.fen()
  };
}

// Interpret Stockfish initial evaluation into a clear Portuguese match expectation
// describing whether the situation points to Victory or Draw for the player.
export function describeInitialPrediction(evalEntry, positionTurn, playerSide, template) {
  if (!evalEntry) {
    const isWin = template?.expectedOutcomeHint === 'vitoria';
    return {
      kind: isWin ? 'vitoria' : 'empate',
      badge: isWin ? 'Objetivo: Vitória' : 'Previsão: Empate',
      headline: isWin
        ? 'Posição favorável — jogue para vencer!'
        : 'Posição equilibrada — tendência de empate',
      detail: template?.brief || 'Conduza a posição com base nos princípios clássicos.'
    };
  }

  const flip = playerSide === positionTurn ? 1 : -1;
  const isMate = evalEntry.kind === 'mate';
  const signedCp = isMate
    ? (evalEntry.value * flip > 0 ? 10000 : -10000)
    : evalEntry.value * flip;
  const pawns = (signedCp / 100).toFixed(1).replace('.', ',');

  if (signedCp >= 85) {
    return {
      kind: 'vitoria',
      badge: 'Previsão: Vitória para você',
      headline: isMate
        ? `Vantagem decisiva (mate forçado em ${Math.abs(evalEntry.value)} lances)!`
        : `Posição vantajosa (+${pawns} peões) — objetivo: Vitória`,
      detail: `${template.brief} O Stockfish confirma vantagem clara para o seu lado: converta o tema clássico sem dar contra-jogo.`
    };
  }

  if (signedCp <= -95) {
    return {
      kind: 'defesa',
      badge: 'Previsão: Empate (Defesa Ativa)',
      headline: `Posição defensiva (${pawns} peões) — objetivo: segurar o Empate`,
      detail: `${template.brief} Você começa sob pressão, mas com técnica defensiva precisa pode neutralizar o ataque e buscar o empate (ou virar em um erro do adversário!).`
    };
  }

  return {
    kind: 'empate',
    badge: 'Previsão: Empate (Equilibrada)',
    headline: `Posição equilibrada (${signedCp >= 0 ? '+' : ''}${pawns} peões) — tendência de Empate`,
    detail: `${template.brief} Com jogo preciso de ambos os lados, esta situação tende ao empate — mas qualquer imprecisão do adversário abre caminho para a vitória!`
  };
}
