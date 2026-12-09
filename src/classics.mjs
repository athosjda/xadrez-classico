// Curated library of classic chess plays — openings, tactical combinations,
// immortal master games, and essential endgames.
// Heavily inspired by "Xadrez Básico" (Dr. Orfeu Gilberto D'Agostini, 5ª ed. Ediouro)
// and timeless landmarks of chess history.

export const CATEGORIES = {
  all: { id: 'all', label: 'Todas as categorias' },
  abertura: { id: 'abertura', label: 'Aberturas Clássicas' },
  tatica: { id: 'tatica', label: 'Tática & Combinações' },
  imortal: { id: 'imortal', label: 'Partidas Imortais' },
  final: { id: 'final', label: 'Finais Clássicos' }
};

export const CLASSICS = [
  // =========================================================================
  // 1. ABERTURAS CLÁSSICAS (Xadrez Básico — Cap. IV)
  // =========================================================================
  {
    id: 'italiana-giuoco-piano',
    title: 'Abertura Italiana (Giuoco Piano)',
    category: 'abertura',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 332',
    side: 'w',
    fen: 'start',
    intro:
      'Uma das aberturas mais antigas e instrutivas do xadrez. Desenvolva rapidamente suas peças menores, mire o ponto sensível f7 e prepare a ruptura central com d4.',
    takeaway:
      'Na Abertura Italiana clássica, c3 prepara a construção de um centro forte com d4, abrindo linhas para os bispos e mantendo o rei pronto para o roque.',
    steps: [
      {
        san: 'e4',
        hint: 'Comece ocupando o centro com o peão do rei para liberar a dama e o bispo de casas claras.',
        why: '1.e4 ocupa imediatamente o centro, controla d5 e abre duas diagonais essenciais de desenvolvimento.',
        wrongExplain: 'Na Abertura Italiana, o plano começa pela ocupação imediata do centro com o peão do rei.'
      },
      { opponent: true, san: 'e5', why: 'As pretas respondem simetricamente, disputando o centro em e5.' },
      {
        san: 'Nf3',
        hint: 'Desenvolva uma peça menor da ala do rei atacando imediatamente o peão central preto.',
        why: '2.Cf3 desenvolve o cavalo para sua casa natural, controla o centro e ataca e5 com ganho de tempo.',
        wrongExplain: 'Sem desenvolver o cavalo da ala do rei com ataque a e5, você perde a iniciativa característica da Italiana.'
      },
      { opponent: true, san: 'Nc6', why: 'As pretas defendem o peão de e5 desenvolvendo o cavalo.' },
      {
        san: 'Bc4',
        hint: 'Coloque o bispo de casas claras na diagonal que aponta diretamente para o ponto mais fraco do campo preto (f7).',
        why: '3.Bc4 define a Abertura Italiana: o bispo domina a diagonal a2-g8 mirando f7 e libera a ala do rei para o roque.',
        wrongExplain: 'O traço essencial da Abertura Italiana é colocar o bispo em c4 pressionando f7 e controlando d5.'
      },
      { opponent: true, san: 'Bc5', why: 'As pretas entram no Giuoco Piano clássico, mirando f2.' },
      {
        san: 'c3',
        hint: 'Prepare um avanço central de peão no próximo lance, garantindo apoio caso haja troca no centro.',
        why: '4.c3 prepara 5.d4 com apoio: quando as pretas trocarem em d4, você recaptura de peão mantendo dois peões centrais.',
        wrongExplain: 'Jogar d4 sem preparo ou esquecer o suporte de c3 enfraquece a luta pelo centro clássico do Giuoco Piano.'
      },
      { opponent: true, san: 'Nf6', why: 'As pretas contra-atacam o peão de e4 com o cavalo.' },
      {
        san: 'd4',
        hint: 'Agora execute a ruptura central que você preparou no lance anterior, atacando o bispo de c5.',
        why: '5.d4 golpeia o centro com ganho de tempo sobre o bispo em c5 e abre colunas e diagonais para o ataque.',
        wrongExplain: 'Com c3 já preparado, adiar o avanço d4 desperdiça a iniciativa e deixa as pretas igualarem facilmente.'
      },
      { opponent: true, san: 'exd4', why: 'As pretas capturam no centro para evitar perder espaço.' },
      {
        san: 'cxd4',
        hint: 'Recapture no centro restabelecendo a dupla de peões centrais e atacando o bispo adversário.',
        why: '6.cxd4 forma o centro ideal de peões (d4 e e4) e ainda obriga o bispo preto de c5 a recuar.',
        wrongExplain: 'Recapturar com o peão de c3 é o motivo pelo qual jogamos 4.c3 — mantém o centro compacto e ganha tempo.'
      }
    ]
  },

  {
    id: 'espanhola-ruy-lopez',
    title: 'Abertura Espanhola (Ruy López)',
    category: 'abertura',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 342',
    side: 'w',
    fen: 'start',
    intro:
      'Considerada por Orfeu D\'Agostini uma das armas mais profundas do xadrez. Pressione indiretamente o centro preto atacando o cavalo defensor de e5 e proteja seu rei rapidamente.',
    takeaway:
      'Na Ruy López (Defesa Morphy), o bispo recua para a4 mantendo a pressão de longo prazo sobre e5, enquanto o roque e Te1 consolidam o centro.',
    steps: [
      {
        san: 'e4',
        hint: 'Abra com o peão do rei para ocupar o centro.',
        why: '1.e4 garante espaço central e ativa o bispo de casas claras e a dama.',
        wrongExplain: 'A Abertura Espanhola pertence às aberturas do Peão do Rei (1.e4).'
      },
      { opponent: true, san: 'e5', why: 'As pretas respondem ocupando o centro.' },
      {
        san: 'Nf3',
        hint: 'Desenvolva o cavalo da ala do rei pressionando o peão de e5.',
        why: '2.Cf3 desenvolve atacando e5 e preparando o roque curto.',
        wrongExplain: 'É fundamental atacar e5 desenvolvendo o cavalo antes de definir a casa do bispo.'
      },
      { opponent: true, san: 'Nc6', why: 'As pretas defendem e5 com o cavalo.' },
      {
        san: 'Bb5',
        hint: 'Pressione o cavalo que defende o peão central preto com seu bispo de casas claras.',
        why: '3.Bb5 caracteriza a Abertura Espanhola: ameaça indiretamente o controle de e5 ao pressionar seu defensor em c6.',
        wrongExplain: 'A marca registrada da Ruy López é 3.Bb5, criando pressão duradoura sobre o cavalo em c6.'
      },
      { opponent: true, san: 'a6', why: 'Defesa Morphy: as pretas questionam imediatamente o bispo branco.' },
      {
        san: 'Ba4',
        hint: 'Mantenha a tensão na diagonal sem ceder seu forte bispo de casas claras tão cedo.',
        why: '4.Ba4 preserva o valioso "bispo espanhol" mantendo a pressão ao longo da diagonal a4-e8.',
        wrongExplain: 'Embora a troca em c6 exista, na linha principal de Morphy recuar o bispo conserva a pressão estratégica.'
      },
      { opponent: true, san: 'Nf6', why: 'As pretas desenvolvem e contra-atacam e4.' },
      {
        san: 'O-O',
        hint: 'Não se assuste com o ataque a e4 — coloque o rei em segurança e traga a torre para o jogo!',
        why: '5.O-O protege o rei e libera a coluna e para a torre; se 5...Cxe4, 6.Te1 recupera o peão com grande vantagem de desenvolvimento.',
        wrongExplain: 'Defender e4 passivamente desperdiça tempo; o roque protege o rei e prepara Te1 para dominar a coluna central.'
      },
      { opponent: true, san: 'Be7', why: 'As pretas preparam o próprio roque e fecham a coluna e.' },
      {
        san: 'Re1',
        hint: 'Agora defenda o peão de e4 com uma peça pesada, preparando a ameaça real de ganhar e5.',
        why: '6.Te1 protege solidamente e4 e agora realmente ameaça Bxc6 seguido de Cxe5.',
        wrongExplain: 'Trazer a torre para e1 defende e4 de forma ativa e ativa a coluna central.'
      }
    ]
  },

  {
    id: 'ataque-fegatello',
    title: 'Ataque Fegatello (Fígado Frito)',
    category: 'abertura',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. IV, p. 338',
    side: 'w',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    intro:
      'Na Defesa dos Dois Cavalos, o ponto f7 é defendido apenas pelo rei. Lance o célebre ataque contra f7 e, quando as pretas caírem na armadilha, execute o sacrifício clássico do cavalo!',
    takeaway:
      'O Ataque Fegatello mostra o poder da iniciativa: ao sacrificar o cavalo em f7, o rei preto é arrastado para o centro sob fogo cruzado da dama, bispo e cavalos.',
    steps: [
      {
        san: 'Ng5',
        hint: 'Una o cavalo ao bispo de c4 para criar um ataque duplo imediato sobre f7.',
        why: '4.Cg5 ataca f7 com duas peças (bispo e cavalo), forçando as pretas a defender imediatamente.',
        wrongExplain: 'Para iniciar a linha clássica do Fegatello na Defesa dos Dois Cavalos, é preciso dobrar o ataque sobre f7.'
      },
      { opponent: true, san: 'd5', why: 'As pretas bloqueiam a diagonal do bispo oferecendo um peão.' },
      {
        san: 'exd5',
        hint: 'Capture o peão central para reabrir a diagonal do seu bispo.',
        why: '5.exd5 abre novamente a mira sobre f7 e ganha um peão central.',
        wrongExplain: 'Sem capturar em d5, a diagonal do bispo fica bloqueada e o ataque perde força.'
      },
      { opponent: true, san: 'Nxd5', why: 'Erro clássico das pretas! (O correto seria 5...Ca5.) Agora o cavalo em d5 está vulnerável ao golpe Fegatello.' },
      {
        san: 'Nxf7',
        hint: 'Hora do sacrifício lendário! Destrua a proteção do rei preto atacando dama e torre ao mesmo tempo.',
        why: '6.Cxf7!! é o coração do Ataque Fegatello: dá um garfo em dama e torre, obrigando o rei preto a sair para o aberto.',
        wrongExplain: 'O lance temático aqui é o sacrifício audacioso em f7, forçando o rei inimigo a abandonar sua segurança.'
      },
      { opponent: true, san: 'Kxf7', why: 'As pretas são obrigadas a capturar o cavalo para não perder a dama ou a torre.' },
      {
        san: 'Qf3+',
        hint: 'Dê xeque com a dama criando um ataque duplo sobre o rei exposto e o cavalo cravado em d5!',
        why: '7.Df3+ dá xeque e ataca o cavalo em d5 (que também está atacado pelo bispo em c4), forçando o rei preto a subir ainda mais para defendê-lo.',
        wrongExplain: 'A sequência exige xeque de dama com ataque duplo ao cavalo de d5, impedindo que o rei preto recue em paz.'
      },
      { opponent: true, san: 'Ke6', why: 'Única forma de manter o cavalo de d5 defendido — mas o rei fica perigosamente no centro.' },
      {
        san: 'Nc3',
        hint: 'Adicione mais um atacante sobre o cavalo cravado em d5 desenvolvendo uma peça nova!',
        why: '8.Cc3 desenvolve com ganho de tempo e coloca pressão esmagadora sobre o cavalo cravado em d5 e o rei em e6.',
        wrongExplain: 'Com o rei preto no centro e d5 cravado, desenvolva novas peças aumentando a pressão sobre o ponto cravado.'
      }
    ]
  },

  {
    id: 'abertura-escocesa',
    title: 'Abertura Escocesa',
    category: 'abertura',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 329',
    side: 'w',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    intro:
      'Em vez de manobras lentas, a Abertura Escocesa abre imediatamente o centro no 3º lance, buscando jogo ativo, colunas abertas e desenvolvimento veloz.',
    takeaway:
      'A Abertura Escocesa liquida rapidamente a tensão central, dando espaço ao peão de e4 e excelente atividade às peças brancas.',
    steps: [
      {
        san: 'd4',
        hint: 'Desafie imediatamente o peão preto de e5 com o peão da dama.',
        why: '3.d4 define a Abertura Escocesa, abrindo o centro e liberando o bispo de c1.',
        wrongExplain: 'Na Escocesa, a ruptura central acontece já no 3º lance com o peão da dama.'
      },
      { opponent: true, san: 'exd4', why: 'As pretas capturam para não perder espaço central.' },
      {
        san: 'Nxd4',
        hint: 'Recapture no centro com uma peça já desenvolvida.',
        why: '4.Cxd4 centraliza o cavalo em uma casa dominante e mantém a dama segura na retaguarda.',
        wrongExplain: 'Recapturar de cavalo centraliza a peça sem expor a dama prematuramente.'
      },
      { opponent: true, san: 'Bc5', why: 'As pretas desenvolvem atacando o cavalo central em d4.' },
      {
        san: 'Be3',
        alt: ['Nb3'],
        hint: 'Defenda o cavalo central desenvolvendo uma nova peça menor!',
        why: '5.Be3 desenvolve o bispo de casas escuras, reforça d4 e ameaça ganhar o bispo de c5 após Cxc6.',
        wrongExplain: 'A melhor resposta aqui protege d4 ao mesmo tempo em que desenvolve uma peça.'
      },
      { opponent: true, san: 'Qf6', why: 'As pretas aumentam a pressão sobre o cavalo de d4.' },
      {
        san: 'c3',
        hint: 'Reforce definitivamente o posto central de d4 com um peão.',
        why: '6.c3 solidifica o cavalo em d4, bloqueia a diagonal da dama preta e garante base firme no centro.',
        wrongExplain: 'Com três peças pretas mirando d4, apoiar o cavalo com o peão de c mantém o domínio central.'
      }
    ]
  },

  {
    id: 'gambito-evans',
    title: 'Gambito Evans',
    category: 'abertura',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. IV, p. 372',
    side: 'w',
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    intro:
      'Criado pelo Capitão William Evans e consagrado por Paul Morphy! Sacrifique um peão da ala da dama para ganhar tempos preciosos, construir um centro avassalador e atacar o rei adversário.',
    takeaway:
      'O Gambito Evans ensina o valor do "fator tempo" estudado por D\'Agostini: um peão lateral é sacrificado para erguer o centro c3+d4 e rocar rapidamente.',
    steps: [
      {
        san: 'b4',
        hint: 'Desvie o bispo preto de c5 oferecendo um peão lateral com ganho de tempo!',
        why: '4.b4!! é o Gambito Evans: ataca o bispo de c5 para ganhar tempo construindo c3 e d4.',
        wrongExplain: 'O Gambito Evans nasce do sacrifício temático do peão da coluna b para desviar o bispo preto.'
      },
      { opponent: true, san: 'Bxb4', why: 'As pretas aceitam o gambito capturando o peão.' },
      {
        san: 'c3',
        hint: 'Ataque o bispo novamente enquanto prepara a ocupação total do centro com d4.',
        why: '5.c3 expulsa o bispo com ganho de tempo e prepara o avanço central imediato.',
        wrongExplain: 'Aproveite que o bispo veio para b4: ataque-o com o peão preparando d4.'
      },
      { opponent: true, san: 'Ba5', why: 'O bispo recua para a5 mantendo a cravada sobre c3.' },
      {
        san: 'd4',
        hint: 'Golpeie o centro imediatamente antes que as pretas consigam se organizar!',
        why: '6.d4 abre linhas para os bispos e a dama enquanto o rei preto ainda está no centro.',
        wrongExplain: 'Sem golpear o centro rapidamente com d4, o sacrifício de peão perde o dinamismo.'
      },
      { opponent: true, san: 'exd4', why: 'As pretas capturam tentando aliviar a pressão.' },
      {
        san: 'O-O',
        hint: 'Não perca tempo recapturando ainda — coloque o rei em segurança e prepare a torre na coluna e!',
        why: '7.O-O ignora a captura imediata para maximizar a vantagem de desenvolvimento; a torre já mira a coluna central e.',
        wrongExplain: 'Em gambitos clássicos, priorize a segurança do rei e a velocidade de desenvolvimento sobre recuperar material imediatamente.'
      }
    ]
  },

  {
    id: 'gambito-do-rei',
    title: 'Gambito do Rei Aceito',
    category: 'abertura',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. IV, p. 369',
    side: 'w',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    intro:
      'A abertura favorita da Escola Romântica! Ofereça o peão de f4 para desviar o peão preto de e5, dominar o centro com d4 e abrir a coluna f para o ataque.',
    takeaway:
      'No Gambito do Rei, 3.Cf3 impede o xeque incômodo Dh4+ e permite construir um centro amplo com Bc4 e d4.',
    steps: [
      {
        san: 'f4',
        hint: 'Ataque o peão central preto de e5 com o peão lateral da ala do rei.',
        why: '2.f4 inicia o Gambito do Rei, buscando eliminar o peão preto de e5 e abrir a coluna f.',
        wrongExplain: 'O Gambito do Rei é definido pelo lance ousado 2.f4 já no segundo lance.'
      },
      { opponent: true, san: 'exf4', why: 'As pretas aceitam o gambito e ameaçam Dh4+.' },
      {
        san: 'Nf3',
        hint: 'Desenvolva uma peça impedindo imediatamente a entrada da dama preta em h4.',
        why: '3.Cf3 (Gambito do Cavalo do Rei) controla h4, desenvolve uma peça e prepara o domínio central.',
        wrongExplain: 'Sem controlar a casa h4, as pretas aplicam o xeque perturbador Dh4+ obrigando seu rei a se mover.'
      },
      { opponent: true, san: 'g5', why: 'As pretas tentam segurar o peão extra em f4.' },
      {
        san: 'Bc4',
        hint: 'Desenvolva o bispo mirando o ponto vulnerável f7 e preparando o roque.',
        why: '4.Bc4 acelera o desenvolvimento e pressiona f7, que ficou mais sensível com o avanço de g5.',
        wrongExplain: 'Desenvolver o bispo para a diagonal ativa a2-g8 é essencial para manter a iniciativa do gambito.'
      },
      { opponent: true, san: 'Bg7', why: 'As pretas fianquetam o bispo para pressionar o centro.' },
      {
        san: 'd4',
        hint: 'Agora ocupe plenamente o centro e abra a diagonal do bispo de c1 para atacar f4!',
        why: '5.d4 cria um centro imponente (d4+e4) e libera o bispo de c1 para recuperar o peão de f4.',
        wrongExplain: 'A grande compensação do Gambito do Rei é conquistar o centro completo com d4.'
      }
    ]
  },

  {
    id: 'gambito-da-dama-ortodoxo',
    title: 'Gambito da Dama Recusado (Ortodoxa)',
    category: 'abertura',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 396',
    side: 'w',
    fen: 'start',
    intro:
      'O pilar do jogo posicional moderno! Ataque o centro preto pelo flanco com c4, desenvolva harmoniosamente suas peças e crie pressão duradoura sobre d5.',
    takeaway:
      'No Gambito da Dama Recusado, a cravada Bg5 pressiona o defensor de d5 enquanto e3 e Cf3 consolidam uma estrutura sólida e ambiciosa.',
    steps: [
      {
        san: 'd4',
        hint: 'Comece com o peão da dama ocupando o centro.',
        why: '1.d4 ocupa o centro já protegido pela dama e abre a diagonal do bispo de c1.',
        wrongExplain: 'O Gambito da Dama pertence às aberturas do Peão da Dama (1.d4).'
      },
      { opponent: true, san: 'd5', why: 'As pretas garantem presença igual no centro.' },
      {
        san: 'c4',
        hint: 'Ofereça o peão lateral da ala da dama para desafiar o peão central preto de d5.',
        why: '2.c4 é o Gambito da Dama: ataca d5 visando trocar um peão lateral por um peão central adversário.',
        wrongExplain: 'O lance temático que define o Gambito da Dama é 2.c4, pressionando d5.'
      },
      { opponent: true, san: 'e6', why: 'As pretas recusam o gambito, sustentando d5 solidamente.' },
      {
        san: 'Nc3',
        hint: 'Desenvolva o cavalo da ala da dama aumentando a pressão sobre d5 e controlando e4.',
        why: '3.Cc3 intensifica a luta pela casa central d5 e mantém o peão de c livre.',
        wrongExplain: 'Desenvolver o cavalo para c3 aumenta imediatamente a pressão sobre o ponto central d5.'
      },
      { opponent: true, san: 'Nf6', why: 'As pretas acrescentam mais um defensor em d5.' },
      {
        san: 'Bg5',
        hint: 'Crave o cavalo que defende d5 desenvolvendo o bispo de casas escuras antes de jogar e3!',
        why: '4.Bg5 desenvolve o bispo fora da cadeia de peões e crava o cavalo defensor de d5.',
        wrongExplain: 'Antes de fechar a diagonal com e3, ative o bispo de c1 cravando o cavalo em f6.'
      },
      { opponent: true, san: 'Be7', why: 'As pretas desfazem a cravada e preparam o roque.' },
      {
        san: 'e3',
        hint: 'Reforce d4 e abra a diagonal do bispo de f1.',
        why: '5.e3 consolida o centro e libera o bispo de casas claras para sair e preparar o roque.',
        wrongExplain: 'Agora que o bispo de c1 já saiu para g5, e3 reforça d4 e libera o desenvolvimento da ala do rei.'
      }
    ]
  },

  {
    id: 'siciliana-dragao',
    title: 'Defesa Siciliana — Variante do Dragão',
    category: 'abertura',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. IV, p. 388',
    side: 'b',
    fen: 'start',
    intro:
      'Jogando de Pretas, lute pela iniciativa desde o 1º lance! Crie uma estrutura assimétrica contra 1.e4 e fianquete seu bispo em g7 para formar a temida diagonal do "Dragão".',
    takeaway:
      'Na Variante do Dragão (chamada "Draconiana" em Xadrez Básico), o bispo em g7 corta o tabuleiro inteiro mirando a ala da dama branca enquanto a coluna c fica aberta para sua torre.',
    steps: [
      { opponent: true, san: 'e4', why: 'As brancas abrem com o peão do rei.' },
      {
        san: 'c5',
        hint: 'Contra-ataque a casa d4 com o peão lateral da ala da dama para criar um jogo desequilibrado.',
        why: '1...c5 define a Defesa Siciliana: disputa d4 de forma assimétrica, buscando maioria central após a troca.',
        wrongExplain: 'A Defesa Siciliana começa imediatamente com 1...c5 para combater d4 pela ala.'
      },
      { opponent: true, san: 'Nf3', why: 'As brancas desenvolvem o cavalo preparando d4.' },
      {
        san: 'd6',
        hint: 'Controle a casa e5 com um peão e abra a diagonal do seu bispo de casas claras.',
        why: '2...d6 impede o avanço e5 das brancas e prepara a estrutura flexível do Dragão.',
        wrongExplain: 'Na linha clássica do Dragão, 2...d6 controla e5 antes da abertura central.'
      },
      { opponent: true, san: 'd4', why: 'As brancas abrem o centro na Siciliana Aberta.' },
      {
        san: 'cxd4',
        hint: 'Troque seu peão lateral pelo peão central das brancas e abra a coluna c!',
        why: '3...cxd4 entrega um peão lateral em troca do peão central d4 e abre a semi-aberta coluna c para suas torres.',
        wrongExplain: 'A ideia estratégica central da Siciliana é trocar o peão de c pelo peão central d4.'
      },
      { opponent: true, san: 'Nxd4', why: 'As brancas recapturam centralizando o cavalo.' },
      {
        san: 'Nf6',
        hint: 'Desenvolva o cavalo da ala do rei atacando o peão central branco em e4!',
        why: '4...Cf6 desenvolve com tempo atacando e4 e obrigando as brancas a defendê-lo.',
        wrongExplain: 'Atacar e4 desenvolvendo o cavalo força a resposta das brancas e acelera o desenvolvimento preto.'
      },
      { opponent: true, san: 'Nc3', why: 'As brancas defendem e4 naturalmente.' },
      {
        san: 'g6',
        hint: 'Prepare o fianqueto do seu bispo de casas escuras na grande diagonal h8-a1!',
        why: '5...g6 caracteriza a Variante do Dragão, abrindo a grande diagonal para o bispo em g7.',
        wrongExplain: 'O símbolo da Variante do Dragão é preparar o fianqueto do bispo de casas escuras com g6.'
      },
      { opponent: true, san: 'Be3', why: 'As brancas fortalecem d4 e preparam o Ataque Iugoslavo ou esquema clássico.' },
      {
        san: 'Bg7',
        hint: 'Complete o fianqueto colocando o "Bispo Dragão" na grande diagonal!',
        why: '6...Bg7 posiciona o bispo na diagonal mais longa do tabuleiro, exercendo enorme pressão sobre d4 e b2.',
        wrongExplain: 'Complete o plano do lance anterior instalando o bispo na casa g7.'
      }
    ]
  },

  {
    id: 'defesa-francesa-avanco',
    title: 'Defesa Francesa — Ataque à Base da Cadeia',
    category: 'abertura',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 374',
    side: 'b',
    fen: 'start',
    intro:
      'Jogando de Pretas, construa uma fortaleza sólida e contra-ataque imediatamente a base da cadeia de peões brancos (d4) quando eles avançarem e5.',
    takeaway:
      'A lição de ouro da Defesa Francesa: toda cadeia de peões deve ser atacada pela sua base — c5, Cc6 e Db6 concentram fogo máximo em d4.',
    steps: [
      { opponent: true, san: 'e4', why: 'As brancas ocupam o centro com o peão do rei.' },
      {
        san: 'e6',
        hint: 'Prepare o avanço d5 com sólido apoio de peão.',
        why: '1...e6 inicia a Defesa Francesa, preparando 2...d5 com sustentação segura.',
        wrongExplain: 'A Defesa Francesa começa com 1...e6 para apoiar o contra-ataque em d5.'
      },
      { opponent: true, san: 'd4', why: 'As brancas formam o centro clássico d4+e4.' },
      {
        san: 'd5',
        hint: 'Conteste o centro branco atacando imediatamente o peão de e4!',
        why: '2...d5 desafia e4 e obriga as brancas a definir a tensão central.',
        wrongExplain: 'O propósito de 1...e6 é jogar 2...d5 imediatamente para pressionar e4.'
      },
      { opponent: true, san: 'e5', why: 'Variante do Avanço: as brancas ganham espaço, mas criam uma cadeia de peões com base em d4.' },
      {
        san: 'c5',
        hint: 'Ataque imediatamente a base da cadeia de peões brancos (o peão em d4)!',
        why: '3...c5 golpeia a base da cadeia branca em d4; sem d4, o peão avançado de e5 desmorona.',
        wrongExplain: 'Na Variante do Avanço da Francesa, atacar a base d4 com c5 é o contra-ataque indispensável.'
      },
      { opponent: true, san: 'c3', why: 'As brancas reforçam a base d4.' },
      {
        san: 'Nc6',
        hint: 'Desenvolva uma peça aumentando a pressão sobre o ponto d4.',
        why: '4...Cc6 desenvolve e coloca mais um atacante mirando d4 (e indiretamente e5).',
        wrongExplain: 'Continue acumulando peças contra a base d4 desenvolvendo o cavalo da ala da dama.'
      },
      { opponent: true, san: 'Nf3', why: 'As brancas adicionam outro defensor em d4.' },
      {
        san: 'Qb6',
        hint: 'Ative a dama pressionando d4 pela terceira vez e ainda mirando o peão de b2!',
        why: '5...Db6 é o lance temático da Francesa: triplica o ataque sobre d4 e dificulta a saída do bispo branco de c1 por causa de b2.',
        wrongExplain: 'Trazer a dama para b6 pressiona d4 e b2 simultaneamente, mantendo as brancas na defensiva.'
      }
    ]
  },

  {
    id: 'defesa-caro-kann',
    title: 'Defesa Caro-Kann Clássica',
    category: 'abertura',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 379',
    side: 'b',
    fen: 'start',
    intro:
      'Semelhante à Francesa, a Caro-Kann prepara d5 — mas com uma vantagem preciosa: deixa o bispo de casas claras livre para sair antes de jogar e6!',
    takeaway:
      'Na Caro-Kann Clássica, desenvolver o bispo de c8 para f5 antes de fechar a diagonal com e6 evita o problema do "bispo mau" estudado por D\'Agostini.',
    steps: [
      { opponent: true, san: 'e4', why: 'As brancas abrem com 1.e4.' },
      {
        san: 'c6',
        hint: 'Prepare o avanço d5 sem bloquear a diagonal do seu bispo de c8!',
        why: '1...c6 prepara 2...d5 preservando a liberdade do bispo de casas claras.',
        wrongExplain: 'A Defesa Caro-Kann inicia com 1...c6 para apoiar d5 mantendo o bispo de c8 livre.'
      },
      { opponent: true, san: 'd4', why: 'As brancas tomam o centro.' },
      {
        san: 'd5',
        hint: 'Conteste o centro atacando o peão de e4.',
        why: '2...d5 disputa o centro com respaldo do peão de c6.',
        wrongExplain: 'Execute o golpe central 2...d5 preparado pelo primeiro lance.'
      },
      { opponent: true, san: 'Nc3', why: 'As brancas defendem e4 desenvolvendo o cavalo.' },
      {
        san: 'dxe4',
        hint: 'Capture o peão central para abrir a diagonal do seu bispo de c8.',
        why: '3...dxe4 simplifica o centro e prepara a saída ativa do bispo para f5.',
        wrongExplain: 'Trocar em e4 libera a casa f5 para o bispo de casas claras.'
      },
      { opponent: true, san: 'Nxe4', why: 'As brancas recapturam centralizando o cavalo.' },
      {
        san: 'Bf5',
        hint: 'Desenvolva o bispo de casas claras para fora da cadeia de peões atacando o cavalo central!',
        why: '4...Bf5 é o lance-chave da Caro-Kann Clássica: ativa o bispo fora da cadeia de peões com ganho de tempo.',
        wrongExplain: 'O grande mérito da Caro-Kann é tirar o bispo de c8 para f5 antes de jogar e6.'
      },
      { opponent: true, san: 'Ng3', why: 'As brancas recuam o cavalo atacando o bispo.' },
      {
        san: 'Bg6',
        hint: 'Recue o bispo para uma casa segura mantendo-o na diagonal ativa h7-b1.',
        why: '5...Bg6 salva o bispo mantendo forte controle da diagonal h7-b1 e preparando e6 e Cd7.',
        wrongExplain: 'Recuar para g6 conserva o bispo na diagonal ativa e evita trocas desfavoráveis.'
      }
    ]
  },

  {
    id: 'defesa-india-do-rei',
    title: 'Defesa Índia do Rei',
    category: 'abertura',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. IV, p. 419',
    side: 'b',
    fen: 'start',
    intro:
      'Uma defesa hipermoderna dinâmica! Permita que as brancas construam um centro de peões enquanto você fianqueta o bispo em g7, faz o roque rápido e depois golpeia o centro com e5!',
    takeaway:
      'A Índia do Rei ilustra a Escola Hipermoderna: primeiro controla-se o centro à distância com peças e fianqueto, para depois contra-atacá-lo com força usando e5.',
    steps: [
      { opponent: true, san: 'd4', why: 'As brancas ocupam o centro com o peão da dama.' },
      {
        san: 'Nf6',
        hint: 'Desenvolva o cavalo controlando e4 e d5 sem comprometer seus peões centrais ainda.',
        why: '1...Cf6 controla e4 e inicia o complexo das Defesas Indianas.',
        wrongExplain: 'As Defesas Indianas contra 1.d4 começam com o desenvolvimento flexível 1...Cf6.'
      },
      { opponent: true, san: 'c4', why: 'As brancas ganham espaço central e na ala da dama.' },
      {
        san: 'g6',
        hint: 'Prepare o fianqueto do bispo de casas escuras em g7.',
        why: '2...g6 abre a grande diagonal para o bispo que será o motor estratégico das pretas.',
        wrongExplain: 'A Índia do Rei prepara o fianqueto da ala do rei com 2...g6.'
      },
      { opponent: true, san: 'Nc3', why: 'As brancas preparam e4.' },
      {
        san: 'Bg7',
        hint: 'Instale o bispo na grande diagonal h8-a1 mirando d4.',
        why: '3...Bg7 pressiona d4 à distância e libera o caminho para o roque curto.',
        wrongExplain: 'Coloque imediatamente o bispo em g7 para ativar a diagonal e preparar o roque.'
      },
      { opponent: true, san: 'e4', why: 'As brancas erguem um centro clássico amplo.' },
      {
        san: 'd6',
        hint: 'Impeça o avanço e5 das brancas e prepare sua própria ruptura central.',
        why: '4...d6 contém e5 e cria a base para o contra-golpe temático e5.',
        wrongExplain: 'Sem 4...d6, as brancas avançam e5 expulsando seu cavalo de f6.'
      },
      { opponent: true, san: 'Nf3', why: 'As brancas desenvolvem apoiando d4.' },
      {
        san: 'O-O',
        hint: 'Coloque seu rei em segurança antes de iniciar o contra-ataque central.',
        why: '5...O-O protege o rei atrás do fianqueto e traz a torre para o jogo.',
        wrongExplain: 'Na Índia do Rei, o roque precede o contra-ataque central para manter o rei blindado.'
      },
      { opponent: true, san: 'Be2', why: 'As brancas se preparam para rocar.' },
      {
        san: 'e5',
        hint: 'Chegou a hora! Golpeie o centro branco com o peão do rei.',
        why: '6...e5 é a ruptura clássica da Índia do Rei, desafiando o centro branco com o rei já seguro.',
        wrongExplain: 'Com o desenvolvimento pronto e o rei rocado, golpeie o centro com 6...e5.'
      }
    ]
  },

  // =========================================================================
  // 2. TÁTICA & ELEMENTOS DE COMBINAÇÃO (Xadrez Básico — Cap. III)
  // =========================================================================
  {
    id: 'mate-de-legal',
    title: 'Mate de Légal',
    category: 'tatica',
    difficulty: 'Iniciante',
    source: 'Clássico da Escola Antiga · Sire de Légal (1750)',
    side: 'w',
    fen: 'rn1qkbnr/ppp2ppp/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',
    intro:
      'Um dos golpes mais célebres da história do xadrez! As pretas cravaram seu cavalo em f3 e jogaram o descuidado 4...g6?. Ignore a cravada sobre sua dama e execute o mate brilhante!',
    takeaway:
      'O Mate de Légal prova que uma cravada relativa nem sempre imobiliza uma peça: três peças menores bem coordenadas superam a própria dama contra um rei sem defesa.',
    steps: [
      {
        san: 'Nxe5',
        hint: 'Capture o peão central de e5 corajosamente — mesmo deixando sua dama exposta ao bispo em g4!',
        why: '5.Cxe5!! é o famoso sacrifício de dama de Légal: se as pretas aceitarem a dama, levam mate forçado em dois lances!',
        wrongExplain: 'Recuar ou defender passivamente perde a chance única de punir a fragilidade de f7 e d5 com o sacrifício temático.'
      },
      { opponent: true, san: 'Bxd1', why: 'As pretas caem na tentação e capturam a dama branca.' },
      {
        san: 'Bxf7+',
        hint: 'Ataque o ponto f7 com xeque, forçando o rei preto a subir para uma casa fatal.',
        why: '6.Bxf7+ retira todas as fugas do rei preto, empurrando-o para e7 onde o cavalo dará o golpe final.',
        wrongExplain: 'Dê xeque primeiro no ponto vulnerável f7 para encurralar o rei adversário.'
      },
      { opponent: true, san: 'Ke7', why: 'Único lance legal do rei preto!' },
      {
        san: 'Nd5#',
        hint: 'Traga o outro cavalo para o centro dando xeque-mate!',
        why: '7.Cd5#!! Xeque-mate puro com três peças menores — o imortal Mate de Légal!',
        wrongExplain: 'Observe as casas ao redor do rei em e7: o outro cavalo aplica o xeque-mate definitivo em d5.'
      }
    ]
  },

  {
    id: 'mate-sufocado-philidor',
    title: 'Mate Sufocado (Rei "em Asfixia")',
    category: 'tatica',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. III, p. 259 (Legado de Philidor)',
    side: 'w',
    fen: '3q1rk1/ppp2Npp/8/8/8/1Q6/PP3PPP/4R1K1 w - - 0 1',
    intro:
      'O mais famoso padrão de mate com cavalo — chamado por D\'Agostini de "Rei em Asfixia". Use um xeque duplo descoberto e um espetacular sacrifício de dama para sufocar o rei preto entre suas próprias peças!',
    takeaway:
      'No Legado de Philidor, o xeque duplo empurra o rei ao canto e o sacrifício de dama obriga a torre inimiga a trancar a última fuga do próprio rei.',
    steps: [
      {
        san: 'Nh6+',
        hint: 'Mova o cavalo dando um XEQUE DUPLO descoberto com a sua dama em b3!',
        why: '1.Ch6+! é xeque duplo (de cavalo e de dama): o rei preto não pode capturar ninguém e é forçado a ir para o canto h8.',
        wrongExplain: 'Apenas um xeque duplo obriga o rei a se mover sem permitir que as pretas capturem ou bloqueiem.'
      },
      { opponent: true, san: 'Kh8', why: 'Único lance legal! (f8 está ocupado pela torre e f7 controlado pela dama e pelo cavalo.)' },
      {
        san: 'Qg8+',
        hint: 'Sacrifique sua dama ao lado do rei preto para obrigar a torre adversária a sufocá-lo!',
        why: '2.Dg8+!! obriga a torre preta a capturar (pois o rei não pode tomar a dama protegida pelo cavalo em h6), fechando o rei no canto.',
        wrongExplain: 'Para dar o mate sufocado, obrigue uma peça preta a ocupar a casa g8 sacrificando a dama ali.'
      },
      { opponent: true, san: 'Rxg8', why: 'Único lance legal — e agora o rei preto está completamente trancado!' },
      {
        san: 'Nf7#',
        hint: 'Aplique o golpe de misericórdia com o cavalo!',
        why: '3.Cf7#!! Xeque-mate sufocado: o rei preto não tem para onde fugir porque suas próprias peças o cercam!',
        wrongExplain: 'Retorne o cavalo para f7 dando xeque ao rei totalmente cercado pelas próprias peças.'
      }
    ]
  },

  {
    id: 'mate-de-anastasia',
    title: 'Mate de Anastasia (Coluna h Aberta)',
    category: 'tatica',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. III, p. 235',
    side: 'w',
    fen: '5rk1/pp3ppp/2p5/5N1Q/8/4R3/PP3PPP/6K1 w - - 0 1',
    intro:
      'Um padrão mortal de ataque ao roque quando o cavalo controla as casas de fuga g6 e g8. Combine xeque de cavalo, sacrifício de dama em h7 e entrada decisiva da torre na coluna h!',
    takeaway:
      'No Mate de Anastasia, o cavalo em e7 sela as casas g8 e g6 enquanto a torre dá mate na coluna h após a demolição do escudo de peões.',
    steps: [
      {
        san: 'Ne7+',
        hint: 'Salte com o cavalo dando xeque e fechando simultaneamente as casas g8 e g6 do rei preto.',
        why: '1.Ce7+ força o rei para o canto h8 e tranca todas as casas de fuga na coluna g.',
        wrongExplain: 'Primeiro posicione o cavalo em e7 com xeque para prender o rei na borda do tabuleiro.'
      },
      { opponent: true, san: 'Kh8', why: 'Único lance legal do rei preto.' },
      {
        san: 'Qxh7+',
        hint: 'Sacrifique a dama no escudo do rei para abrir a coluna h com ganho de tempo!',
        why: '2.Dxh7+!! destrói o peão protetor e atrai o rei preto para a coluna h aberta.',
        wrongExplain: 'Sem abrir a coluna h com o sacrifício forçado da dama, o rei preto escapa ou se defende.'
      },
      { opponent: true, san: 'Kxh7', why: 'As pretas são obrigadas a capturar a dama.' },
      {
        san: 'Rh3#',
        hint: 'Deslize a torre para a coluna h aberta e finalize o mate!',
        why: '3.Th3#!! Xeque-mate clássico de Anastasia: o cavalo em e7 impede o rei de fugir para g8 ou g6.',
        wrongExplain: 'Com a coluna h escancarada e a coluna g bloqueada pelo cavalo em e7, leve a torre para h3.'
      }
    ]
  },

  {
    id: 'sacrificio-grego-h7',
    title: 'Sacrifício Grego em h7 (Falta Cf6)',
    category: 'tatica',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. III, p. 241',
    side: 'w',
    fen: 'r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/2PB1N2/PP3PPP/R1BQ1RK1 w - - 0 1',
    intro:
      'Como ensina D\'Agostini no capítulo de Ataques ao Roque: sem o cavalo defensor em f6, o peão de h7 torna-se alvo do lendário Sacrifício Grego! Demolindo o roque com bispo, cavalo e dama.',
    takeaway:
      'O Sacrifício Grego (Bxh7+! Rxh7 Cg5+ seguido de Dh5) funciona sempre que o defensor f6 está ausente, seu peão e5 corta o retorno das peças e sua dama + cavalo alcançam rapidamente o ataque.',
    steps: [
      {
        san: 'Bxh7+',
        hint: 'Destrua o escudo do roque sacrificando o bispo no ponto h7!',
        why: '1.Bxh7+!! inicia o clássico Sacrifício Grego: arranca o rei de seu abrigo aproveitando a ausência do cavalo em f6.',
        wrongExplain: 'Quando o bispo mira h7, o cavalo chega em g5 e a dama em h5 sem Cf6 para defender, o golpe imediato é Bxh7+!'
      },
      { opponent: true, san: 'Kxh7', why: 'As pretas aceitam o bispo (recusar deixa um peão a menos e o rei exposto).' },
      {
        san: 'Ng5+',
        hint: 'Traga o cavalo com xeque, abrindo o caminho para a sua dama saltar à coluna h!',
        why: '2.Cg5+ dá xeque, controla casas cruciais ao redor do rei e libera a entrada da dama em h5.',
        wrongExplain: 'O segundo golpe do Sacrifício Grego é sempre Cg5+, mantendo a iniciativa com xeque e liberando a dama.'
      },
      { opponent: true, san: 'Kg8', why: 'O rei tenta recuar para o abrigo.' },
      {
        san: 'Qh5',
        hint: 'Entre com a dama ameaçando xeque-mate imediato em h7!',
        why: '3.Dh5 ameaça Dh7# imparável sem grandes concessões materiais (forçando as pretas a entregar a dama ou levar mate).',
        wrongExplain: 'Com o cavalo em g5 cobrindo f7 e h7, leve a dama para a coluna h criando ameaça direta de mate.'
      },
      { opponent: true, san: 'Re8', why: 'As pretas abrem f8 para o rei tentar fugir.' },
      {
        san: 'Qxf7+',
        hint: 'Capture o peão de f7 com xeque, mantendo o rei preto sob ataque mortal!',
        why: '4.Dxf7+ captura f7 com xeque, destrói o resto da defesa e deixa o ataque branco decisivo.',
        wrongExplain: 'Aproveite o apoio do cavalo em g5 para invadir f7 com xeque, sem dar respiro ao rei adversário.'
      }
    ]
  },

  {
    id: 'mate-corredor-desvio',
    title: 'Mate de Corredor & Desvio da Dama',
    category: 'tatica',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. III, p. 251 & 254',
    side: 'w',
    fen: '3r2k1/5ppp/8/8/1q6/8/1Q3PPP/3R2K1 w - - 0 1',
    intro:
      'O rei preto está "sem respiração" atrás de seus próprios peões na 8ª fileira. Porém, a torre em d8 está defendida pela dama preta. Use o princípio da peça sobrecarregada e do desvio!',
    takeaway:
      'Quando uma peça adversária cumpre duas funções defensivas ao mesmo tempo (proteger a torre e evitar o mate), um lance de desvio ou captura direta desmonta toda a defesa.',
    steps: [
      {
        san: 'Rxd8+',
        hint: 'Capture diretamente na 8ª fileira aproveitando que a dama preta em b4 está desprotegida ou sobrecarregada? Observe a torre de d8!',
        why: '1.Txd8+! força a dama preta a interpor em f8 (já que o rei não tem saída), perdendo uma torre limpa ou levando mate!',
        wrongExplain: 'Olhe a última fileira das pretas: o rei em g8 não tem respiro, e a torre de d8 é a única proteção contra o mate imediato.'
      },
      { opponent: true, san: 'Qf8', why: 'Único lance legal para evitar mate imediato!' },
      {
        san: 'Rxf8+',
        hint: 'Elimine a dama que se interpôs mantendo a pressão total.',
        why: '2.Txf8+ elimina a dama adversária com xeque, deixando as brancas com uma dama inteira de vantagem!',
        wrongExplain: 'Não deixe a dama preta escapar — capture-a em f8 com xeque!'
      }
    ]
  },

  {
    id: 'desvio-sobrecarga-dama',
    title: 'Desvio do Defensor da 8ª Fileira',
    category: 'tatica',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. III, p. 220 & 251',
    side: 'w',
    fen: '3r2k1/1p1q1ppp/p7/8/8/1Q5P/PP3PP1/3RR1K1 w - - 0 1',
    intro:
      'A torre preta em d8 parece proteger solidamente a dama em d7 — mas ela está sobrecarregada! Ela também é a única peça impedindo o mate na 8ª fileira. Explore essa sobrecarga imediatamente!',
    takeaway:
      'Quando uma peça adversária acumula duas tarefas defensivas vitais (proteger outra peça e vigiar o mate de corredor), um golpe de desvio derruba toda a posição.',
    steps: [
      {
        san: 'Rxd7',
        hint: 'Capture diretamente a dama preta! Observe o que acontece com a 8ª fileira se a torre preta recapturar.',
        why: '1.Txd7!! explora a sobrecarga da torre em d8: se ela recapturar, abandona a última fileira levando mate imediato!',
        wrongExplain: 'Olhe para a torre preta em d8: ela não pode abandonar a 8ª horizontal sem permitir Te8#!'
      },
      { opponent: true, san: 'Rxd7', why: 'As pretas caem no desvio e recapturam a torre em d7.' },
      {
        san: 'Re8#',
        hint: 'A torre defensora saiu da 8ª fileira — aplique o mate de corredor!',
        why: '2.Te8#!! Xeque-mate! O rei preto está preso atrás dos próprios peões sem respiração.',
        wrongExplain: 'Com a torre preta desviada para d7, leve sua torre de e1 até a 8ª fileira dando xeque-mate!'
      }
    ]
  },

  {
    id: 'garfo-atracao-cavalo',
    title: 'Atração & Ataque Duplo do Cavalo ("Garfo Real")',
    category: 'tatica',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. III, p. 229 & 260',
    side: 'w',
    fen: 'r2q2k1/ppp2ppp/2n5/4N3/8/8/PPP2PPP/R2Q2K1 w - - 0 1',
    intro:
      'No capítulo "Ataque Duplo do Cavalo ao Rei e à Dama", D\'Agostini mostra como o cavalo pune peças alinhadas. Aqui, uma simples troca prévia não basta — ou será que um sacrifício tático força o ganho de material?',
    takeaway:
      'Combinar uma captura que remove o defensor ou atrai uma peça pesada com o salto do cavalo cria ataques duplos inevitáveis.',
    steps: [
      {
        san: 'Nxc6',
        hint: 'Elimine primeiro o cavalo que protege a dama e defende casas-chave, aproveitando a coluna d aberta!',
        why: '1.Cxc6 ataca a dama preta; se 1...bxc6, as brancas trocam damas estragando a estrutura, e se 1...Dxd1+ 2.Txd1 bxc6, as brancas dominam a coluna d!',
        wrongExplain: 'Aproveite o ataque direto ao cavalo em c6 que ataca a dama preta simultaneamente.'
      },
      { opponent: true, san: 'Qxd1+', why: 'As pretas trocam damas para evitar perder tempo com a dama atacada.' },
      {
        san: 'Rxd1',
        hint: 'Recapture a dama assumindo o domínio absoluto da coluna d aberta!',
        why: '2.Txd1 conquista a coluna d aberta e ainda ameaça o garfo Ce7+ seguido da queda de peões na ala da dama.',
        wrongExplain: 'Recapture com a torre para dominar a coluna d aberta.'
      },
      { opponent: true, san: 'bxc6', why: 'As pretas recapturam o cavalo, ficando com peões dobrados e isolados.' },
      {
        san: 'Rd7',
        hint: 'Infiltre sua torre na 7ª horizontal atacando a base de peões das pretas!',
        why: '3.Td7 invade a 7ª fileira ("Torres na Sétima Horizontal" — Cap. III, p. 265), paralisando as peças pretas e atacando c7.',
        wrongExplain: 'Com a coluna d aberta, o objetivo imediato da torre é invadir a 7ª horizontal.'
      }
    ]
  },

  {
    id: 'torres-setima-horizontal',
    title: 'Torres na Sétima Horizontal (Mate Forçado)',
    category: 'tatica',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. III, p. 265',
    side: 'w',
    fen: '5rk1/1RR3pp/8/8/8/7P/5PP1/6K1 w - - 0 1',
    intro:
      'Duas torres dobradas na 7ª fileira são devastadoras ("Mate dos Porcos Cegos"). Como a torre preta em f8 tranca a fuga do próprio rei, coordene suas torres na 7ª horizontal para aplicar xeque-mate em 3 lances!',
    takeaway:
      'Duas torres na 7ª horizontal cortam totalmente o rei inimigo na última fileira e criam redes de mate fulminantes.',
    steps: [
      {
        san: 'Rxg7+',
        hint: 'Capture o peão de g7 dando xeque com a torre da coluna c!',
        why: '1.Txg7+ elimina a barreira de peões mantendo a outra torre na 7ª fileira e forçando o rei ao canto.',
        wrongExplain: 'Capture em g7 com xeque para abrir caminho ao mate com as duas torres coordenadas.'
      },
      { opponent: true, san: 'Kh8', why: 'Único lance legal do rei preto (a torre preta em f8 bloqueia a casa f8).' },
      {
        san: 'Rxh7+',
        hint: 'Limpe o último peão com xeque, mantendo a outra torre pronta em b7!',
        why: '2.Txh7+ força o rei de volta para g8, preparando o golpe final na 7ª fileira.',
        wrongExplain: 'Elimine o peão de h7 com xeque para empurrar o rei de volta para g8.'
      },
      { opponent: true, san: 'Kg8', why: 'Único lance legal do rei preto.' },
      {
        san: 'Rbg7#',
        hint: 'Traga a torre de b7 para g7 — protegida pela sua torre de h7 — dando xeque-mate!',
        why: '3.Tbg7#!! Xeque-mate exemplar ("Mate dos Porcos Cegos")! A torre em g7 é protegida pela torre em h7, e a própria torre preta em f8 impede o rei de escapar!',
        wrongExplain: 'Dê xeque-mate em g7 com a torre de b7 (desambiguada como Tbg7# porque ambas as torres alcançam g7).'
      }
    ]
  },

  // =========================================================================
  // 3. PARTIDAS IMORTAIS & GRANDES MESTRES (Xadrez Básico Cap. IV/V + História)
  // =========================================================================
  {
    id: 'partida-da-opera-morphy',
    title: 'Partida da Ópera — Paul Morphy (1858)',
    category: 'imortal',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. IV, p. 311 (Paris, 1858)',
    side: 'w',
    fen: '4kb1r/p2r1ppp/4qn2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 2 15',
    intro:
      'A partida mais famosa da história do xadrez, analisada por D\'Agostini como modelo de desenvolvimento e colunas abertas! Paul Morphy, num camarote da Ópera de Paris, liquida a cravada em d7 e coroa o ataque com um sacrifício eterno de dama.',
    takeaway:
      'A Partida da Ópera prova que desenvolvimento rápido, cravadas e torres em colunas abertas superam um exército inteiro ainda adormecido na casa inicial.',
    steps: [
      {
        san: 'Bxd7+',
        hint: 'Elimine a torre cravada em d7 com xeque, mantendo a cravada sobre o próximo defensor!',
        why: '15.Bxd7+ elimina a torre defensora com xeque e atrai o cavalo de f6 para d7, onde ficará cravado pelo bispo de g5.',
        wrongExplain: 'Aproveite a cravada sobre a torre em d7 — você pode eliminar o defensor mantendo a iniciativa com xeque!'
      },
      { opponent: true, san: 'Nxd7', why: 'O cavalo precisa recapturar, ficando agora sobrecarregado na defesa de d8.' },
      {
        san: 'Qb8+',
        hint: 'Sacrifique sua dama na 8ª fileira para desviar o cavalo que ainda defende d8!',
        why: '16.Db8+!! O lance imortal de Morphy! Força o cavalo de d7 a sair da defesa de d8, selando o mate.',
        wrongExplain: 'Com o bispo em g5 protegendo d8 e sua torre pronta em d1, desvie o cavalo de d7 sacrificando a dama em b8!'
      },
      { opponent: true, san: 'Nxb8', why: 'Único lance legal do Duque de Brunswick e do Conde Isouard!' },
      {
        san: 'Rd8#',
        hint: 'Finalize com a torre na coluna d aberta!',
        why: '17.Td8#!! Xeque-mate imortal! A torre é protegida pelo bispo em g5 e o rei preto está sufocado pelas próprias peças.',
        wrongExplain: 'Desça a torre até d8 para dar o xeque-mate com apoio do bispo em g5.'
      }
    ]
  },

  {
    id: 'steinitz-bardeleben-1895',
    title: 'Steinitz x von Bardeleben — A Torre Intocável (1895)',
    category: 'imortal',
    difficulty: 'Avançado',
    source: 'Xadrez Básico — p. 107 (Hastings, 1895)',
    side: 'w',
    fen: 'r1r1k3/pp1qn2p/5pp1/3p2N1/6Q1/8/PP3PPP/2R1R1K1 w - - 2 22',
    intro:
      'Celebrada em Xadrez Básico (p. 107)! Em Hastings 1895, Wilhelm Steinitz deixou TODAS as suas peças em tomada (dama, torre em c1 e torre em e7) para perseguir o rei preto na 7ª fileira com uma torre intocável!',
    takeaway:
      'A combinação de Steinitz mostra a força da iniciativa absoluta: enquanto o rei preto corre sob xeques forçados e ameaça de mate na 8ª fileira, o adversário não tem tempo de capturar nenhuma peça branca!',
    steps: [
      {
        san: 'Rxe7+',
        hint: 'Ignore que sua dama e sua torre de c1 estão atacadas! Capture o cavalo em e7 dando xeque!',
        why: '22.Txe7+!! Um dos lances mais geniais da história: se 22...Dxe7, 23.Txc8+ vence; se 22...Rxe7, 23.Te1+ leva ao mate forçado!',
        wrongExplain: 'Não defenda suas peças passivamente! Ataque o rei preto diretamente capturando o defensor central em e7 com xeque.'
      },
      { opponent: true, san: 'Kf8', why: 'Se 22...Rxe7, 23.Te1+ força mate; Bardeleben foge com o rei para f8 mantendo o ataque à dama e torre.' },
      {
        san: 'Rf7+',
        hint: 'Continue perseguindo o rei na 7ª fileira mantendo sua torre intocável (pois a dama em d7 continua caindo se o rei tomar)!',
        why: '23.Tf7+!! Ainda deixando a dama e a torre de c1 penduradas! Se 23...Rxf7, 24.Dxd7+ vence facilmente.',
        wrongExplain: 'Mantenha o xeque implacável na 7ª fileira com a torre — o rei preto não pode capturá-la sem perder a dama!'
      },
      { opponent: true, san: 'Kg8', why: 'O rei tenta escapar em direção ao canto.' },
      {
        san: 'Rg7+',
        hint: 'Mais um passo na 7ª fileira perseguindo o rei preto!',
        why: '24.Tg7+!! O famoso "moinho de torre" de Steinitz: cada casa do rei é punida e a torre continua intocável!',
        wrongExplain: 'Continue empurrando o rei ao canto com xeque de torre em g7!'
      },
      { opponent: true, san: 'Kh8', why: 'Se 24...Rf8, 25.Cxh7+ dá mate rápido; o rei vai para o canto h8.' },
      {
        san: 'Rxh7+',
        hint: 'Limpe o último peão da 7ª horizontal com xeque! (Aqui von Bardeleben saiu do salão sem voltar — mate em 10 forçado!)',
        why: '25.Txh7+!! Coroação da combinação imortal de Steinitz — após 25...Rg8, 26.Tg7+ Rh8 27.Dh4+ conduz a um mate inevitável!',
        wrongExplain: 'Capture o peão de h7 com xeque completando a varredura lendária da 7ª fileira!'
      }
    ]
  },

  {
    id: 'partida-imortal-anderssen',
    title: 'A Partida Imortal — Anderssen x Kieseritzky (1851)',
    category: 'imortal',
    difficulty: 'Intermediário',
    source: 'Londres, 1851 · Clássico da Escola Antiga',
    side: 'w',
    fen: 'r1b1k1nr/p2p1ppp/n2B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1 w kq - 2 21',
    intro:
      'Após sacrificar um bispo e AMBAS as torres, Adolf Anderssen chega ao clímax mais célebre do século XIX! Execute os três lances finais que encerraram A Partida Imortal com um sacrifício brilhante de dama.',
    takeaway:
      'Na Partida Imortal, três peças menores coordenadas em torno do rei inimigo derrotam todo um exército de torres e dama fora de jogo.',
    steps: [
      {
        san: 'Nxg7+',
        hint: 'Abra a sequência mortal com xeque de cavalo na ala do rei, empurrando o rei preto para d8!',
        why: '21.Cxg7+! retira o rei preto de e8, empurrando-o para a casa fatal d8 onde a rede de mate se fecha.',
        wrongExplain: 'Inicie o ataque forçado dando xeque com o cavalo de f5 em g7.'
      },
      { opponent: true, san: 'Kd8', why: 'Único lance legal do rei preto!' },
      {
        san: 'Qf6+',
        hint: 'O sacrifício final! Entregue sua dama em f6 para desviar o cavalo de g8 da defesa de e7!',
        why: '22.Df6+!! O grand finale da Partida Imortal: atrai o cavalo de g8 para f6, liberando a casa e7 para o bispo dar mate!',
        wrongExplain: 'Veja que o cavalo preto em g8 defende e7: sacrifique sua dama dando xeque em f6 para desviá-lo!'
      },
      { opponent: true, san: 'Nxf6', why: 'Único lance legal das pretas!' },
      {
        san: 'Be7#',
        hint: 'Aplique o xeque-mate imortal com o bispo!',
        why: '23.Be7#!! Xeque-mate! Duas torres, um bispo e a dama sacrificados para um mate puro com apenas três peças menores!',
        wrongExplain: 'Com o cavalo desviado de g8, leve seu bispo de d6 para e7 dando xeque-mate!'
      }
    ]
  },

  {
    id: 'partida-sempreviva-anderssen',
    title: 'A Sempre-Viva — Anderssen x Dufresne (1852)',
    category: 'imortal',
    difficulty: 'Avançado',
    source: 'Berlim, 1852 · Clássico Mundial',
    side: 'w',
    fen: '1r2k1r1/pbppnp1p/1bn2P2/8/Q7/B1PB1q2/P4PPP/3RR1K1 w - - 0 20',
    intro:
      'As pretas ameaçam mate imediato em g2! Porém, Adolf Anderssen ignora a ameaça e inicia uma cascata de sacrifícios de torre e dama que caça o rei preto pelo centro até o mate.',
    takeaway:
      'Quando todos os seus lances são xeques forçados, a ameaça de mate do adversário jamais chega a acontecer — a iniciativa dita o ritmo até o fim.',
    steps: [
      {
        san: 'Rxe7+',
        hint: 'Não há tempo para defender g2! Comece uma sequência forçada capturando o cavalo em e7 com xeque!',
        why: '20.Txe7+! sacrifica a torre mantendo a iniciativa absoluta e obrigando o cavalo de c6 a abandonar o centro.',
        wrongExplain: 'Se você perder um tempo defendendo g2, perde o ataque! Capture em e7 com xeque imediatamente.'
      },
      { opponent: true, san: 'Nxe7', why: 'Se 20...Rd8, 21.Txd7+ é devastador; Dufresne captura a torre.' },
      {
        san: 'Qxd7+',
        hint: 'Sacrifique a DAMA em d7 para arrastar o rei preto ao centro sob xeque duplo descoberto!',
        why: '21.Dxd7+!! O lance lendário da Sempre-Viva: atrai o rei para d7 preparando um xeque duplo letal com o bispo e a torre!',
        wrongExplain: 'Sacrifique a dama em d7 com xeque para atrair o rei preto à coluna d da sua torre!'
      },
      { opponent: true, san: 'Kxd7', why: 'Único lance legal!' },
      {
        san: 'Bf5+',
        hint: 'Dê XEQUE DUPLO descoberto com o bispo e a torre de d1!',
        why: '22.Bf5+! Xeque duplo! O rei preto não pode capturar ninguém e precisa fugir para a 8ª fileira.',
        wrongExplain: 'Mova o bispo de d3 dando xeque duplo descoberto junto com a torre de d1!'
      },
      { opponent: true, san: 'Ke8', why: 'Se 22...Rc6, 23.Bd7# é mate imediato; o rei recua para e8.' },
      {
        san: 'Bd7+',
        hint: 'Empurre o rei preto para o canto f8 dando xeque com o bispo!',
        why: '23.Bd7+ força o rei para f8 (pois Rd8 leva Bxe7# imediato), onde o bispo dará mate no lance seguinte.',
        wrongExplain: 'Dê xeque com o bispo em d7 fechando as saídas do rei preto.'
      },
      { opponent: true, san: 'Kf8', why: 'O rei tenta a última fuga em f8.' },
      {
        san: 'Bxe7#',
        hint: 'Complete o mate com o bispo de a3 capturando o cavalo cravado em e7!',
        why: '24.Bxe7#!! Xeque-mate imortal da Sempre-Viva! Os dois bispos e o peão em f6 selam todas as casas do rei!',
        wrongExplain: 'Capture o cavalo em e7 com o bispo de a3 para dar o xeque-mate final!'
      }
    ]
  },

  {
    id: 'botvinnik-capablanca-1938',
    title: 'Botvinnik x Capablanca — O Sacrifício Posicional (1938)',
    category: 'imortal',
    difficulty: 'Avançado',
    source: 'Xadrez Básico — Cap. V, p. 566 (Torneio AVRO, 1938)',
    side: 'w',
    fen: '8/p3q1kp/1p2Pnp1/3pQ3/2pP4/1nP3N1/1B4PP/6K1 w - - 5 30',
    intro:
      'Destacada nas Partidas de Mestres de Xadrez Básico (p. 566)! Mikhail Botvinnik supera o lendário Capablanca com um dos sacrifícios mais profundos de todos os tempos: entrega bispo e cavalo para fazer o peão passado e6 coroar!',
    takeaway:
      'Na obra-prima de Botvinnik contra Capablanca, dois sacrifícios brilhantes (Ba3!! e Ch5+!) desviam a dama preta e abrem caminho para o peão passado em e6 decidir a partida.',
    steps: [
      {
        san: 'Ba3',
        hint: 'Desvie a dama preta que bloqueia o seu peão passado em e6 — sacrificando o bispo na diagonal a3-f8!',
        why: '30.Ba3!! Um dos lances mais famosos do século XX: ataca a dama em e7; se ela sair da coluna e, e7 avança imparável!',
        wrongExplain: 'A dama preta em e7 é a única peça bloqueando seu peão passado de e6 — encontre como desviá-la sacrificando o bispo!'
      },
      { opponent: true, san: 'Qxa3', why: 'Capablanca aceita o bispo, esperando dar xeques perpétuos — mas Botvinnik viu mais longe!' },
      {
        san: 'Nh5+',
        hint: 'Segundo sacrifício! Entregue o cavalo em h5 com xeque para abrir caminho à sua dama e eliminar o cavalo de f6!',
        why: '31.Ch5+!! Se 31...gxh5, a dama branca entra em g5+ capturando o cavalo de f6 com ganho de tempo decisivo!',
        wrongExplain: 'Aproxime o cavalo dando xeque em h5: se o peão g6 capturar, o cavalo preto em f6 fica sem defesa!'
      },
      { opponent: true, san: 'gxh5', why: 'O peão precisa capturar (senão Cxf6 vence imediatamente).' },
      {
        san: 'Qg5+',
        hint: 'Entre com a dama dando xeque e atacando o cavalo desprotegido em f6!',
        why: '32.Dg5+ força o rei preto para f8 e ganha o cavalo de f6 com xeque.',
        wrongExplain: 'Dê xeque em g5 para capturar o cavalo em f6 no próximo lance mantendo o ataque!'
      },
      { opponent: true, san: 'Kf8', why: 'O rei preto recua para defender o cavalo.' },
      {
        san: 'Qxf6+',
        hint: 'Capture o cavalo em f6 com xeque, mantendo controle absoluto da casa e7!',
        why: '33.Dxf6+ elimina o último defensor de e7 com xeque!',
        wrongExplain: 'Capture o cavalo em f6 dando xeque ao rei preto.'
      },
      { opponent: true, san: 'Kg8', why: 'Único lance sensato (33...Re8 34.Df7+ Rd8 35.Dd7# é mate!).' },
      {
        san: 'e7',
        hint: 'Avance o peão passado triunfalmente até a 7ª fileira!',
        why: '34.e7!! O peão está a um passo de virar dama (ameaçando Df8# e e8=D) e os xeques da dama preta logo acabam — vitória histórica de Botvinnik!',
        wrongExplain: 'Empurre o peão passado de e6 para e7, criando ameaças imparáveis de promoção e mate!'
      }
    ]
  },

  {
    id: 'lasker-bauer-duplo-bispo',
    title: 'Lasker x Bauer — O Duplo Sacrifício de Bispos (1889)',
    category: 'imortal',
    difficulty: 'Intermediário',
    source: 'Amsterdã, 1889 · Clássico Mundial',
    side: 'w',
    fen: 'r4rk1/1b2bppp/ppq1p3/2ppB2n/5P2/1P1BP3/P1PPQ1PP/R4RK1 w - - 0 15',
    intro:
      'O modelo eterno do Duplo Sacrifício de Bispos criado pelo campeão mundial Emanuel Lasker! Seus dois bispos apontam como lasers para h7 e g7. Destrua o roque preto com ambos os bispos e traga a torre pela 3ª fileira!',
    takeaway:
      'O Duplo Sacrifício de Bispos (Bxh7+! e Bxg7!) arrasa o escudo do roque sempre que a dama e uma torre conseguem invadir rapidamente a coluna h.',
    steps: [
      {
        san: 'Bxh7+',
        hint: 'Primeiro sacrifício de bispo: demole o peão de h7 com xeque!',
        why: '15.Bxh7+!! inicia o célebre duplo sacrifício: atrai o rei para h7 e deixa o cavalo de h5 vulnerável ao golpe de dama.',
        wrongExplain: 'Comece demolindo a proteção do roque sacrificando o bispo de d3 em h7!'
      },
      { opponent: true, san: 'Kxh7', why: 'As pretas aceitam o primeiro bispo.' },
      {
        san: 'Qxh5+',
        hint: 'Capture o cavalo em h5 com xeque, empurrando o rei de volta para g8!',
        why: '16.Dxh5+ recupera um cavalo com xeque e instala a dama na porta do roque preto.',
        wrongExplain: 'Capture o cavalo exposto em h5 dando xeque!'
      },
      { opponent: true, san: 'Kg8', why: 'O rei preto recua para g8.' },
      {
        san: 'Bxg7',
        hint: 'SEGUNDO sacrifício de bispo! Elimine o último peão protetor em g7!',
        why: '17.Bxg7!! O lance imortal de Lasker: destrói completamente o abrigo do rei preto e ameaça Dh8#!',
        wrongExplain: 'Sacrifique agora o segundo bispo em g7 para abrir completamente o rei preto!'
      },
      { opponent: true, san: 'Kxg7', why: 'Se não capturar, 18.Dh8# é mate! As pretas precisam aceitar.' },
      {
        san: 'Qg4+',
        hint: 'Dê xeque com a dama em g4 para empurrar o rei à coluna h e preparar a subida da torre!',
        why: '18.Dg4+ força o rei preto para h7 e libera a 3ª fileira para a torre entrar dando mate.',
        wrongExplain: 'Mantenha o rei sob xeque em g4 para forçá-lo à coluna h antes de trazer a torre!'
      },
      { opponent: true, san: 'Kh7', why: 'Única casa segura momentânea para o rei preto.' },
      {
        san: 'Rf3',
        hint: 'Traga o reforço fatal! Levante a torre pela 3ª fileira visando Th3#!',
        why: '19.Tf3!! ameaça 20.Th3# imparável (as pretas terão de entregar a dama para sobreviver) — obra-prima absoluta de Emanuel Lasker!',
        wrongExplain: 'Eleve sua torre de f1 para a 3ª horizontal preparando o mate irresistível em h3!'
      }
    ]
  },

  // =========================================================================
  // 4. FINAIS CLÁSSICOS ESSENCIAIS (Xadrez Básico — Cap. II)
  // =========================================================================
  {
    id: 'final-lucena-ponte',
    title: 'Posição de Lucena — A Construção da Ponte',
    category: 'final',
    difficulty: 'Avançado',
    source: 'Xadrez Básico — Cap. II, p. 167',
    side: 'w',
    fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
    intro:
      'O final de torres mais importante de todo o xadrez! Seu peão está na 7ª fileira, mas seu rei está preso na frente dele. Afaste o rei preto e construa a lendária "Ponte de Lucena" na 4ª fileira para bloquear os xeques verticais!',
    takeaway:
      'A Técnica de Lucena (1.Td1+ ou Tc1+ para afastar o rei, depois a torre na 4ª fileira construindo a ponte) é a chave universal para vencer finais de Torre e Peão contra Torre.',
    steps: [
      {
        san: 'Rd1+',
        hint: 'Primeiro corte o rei preto para longe da casa de coroação com um xeque na coluna d!',
        why: '1.Td1+ obriga o rei preto a se afastar para a coluna e, liberando espaço para o seu rei sair de b8.',
        wrongExplain: 'Antes de mover o rei ou a torre lateralmente, afaste o rei preto da coluna d com xeque!'
      },
      { opponent: true, san: 'Ke7', why: 'O rei preto recua para e7 tentando manter-se próximo.' },
      {
        san: 'Rd4',
        hint: 'Agora prepare a famosa "Ponte"! Leve sua torre para a 4ª fileira — ela servirá de escudo contra os futuros xeques verticais.',
        why: '2.Td4!! constrói a Ponte de Lucena na 4ª horizontal. Quando o rei branco sair e a torre preta der xeques por baixo, a torre branca cobrirá em b4!',
        wrongExplain: 'Na Posição de Lucena, leve sua torre para a 4ª fileira antes de liberar seu rei, preparando o bloqueio dos xeques.'
      },
      { opponent: true, san: 'Rb2', why: 'As pretas aguardam na coluna b para impedir a saída direta do rei.' },
      {
        san: 'Kc7',
        hint: 'Saia da frente do peão com o rei, ameaçando promover no próximo lance!',
        why: '3.Rc7 libera a casa de promoção b8 e força as pretas a iniciar os xeques.',
        wrongExplain: 'Agora que a ponte está pronta na 4ª fileira, saia com o rei para a coluna c ameaçando coroar.'
      },
      { opponent: true, san: 'Rc2+', why: 'As pretas dão xeque por baixo tentando afastar o rei.' },
      {
        san: 'Kb6',
        hint: 'Aproxime seu rei da 4ª fileira mantendo proteção ao peão ou preparando o bloqueio.',
        why: '4.Rb6 desce em direção à ponte de d4, pronto para cobrir os xeques.',
        wrongExplain: 'Caminhe com o rei em direção à 4ª fileira sem abandonar o peão.'
      },
      { opponent: true, san: 'Rb2+', why: 'As pretas dão outro xeque pela coluna b.' },
      {
        san: 'Kc6',
        hint: 'Aproxime-se mais um passo da sua torre na 4ª fileira!',
        why: '5.Rc6 continua descendo em direção à ponte; no próximo xeque você finalmente se aproximará da 4ª fileira para fechar a ponte!',
        wrongExplain: 'Desça o rei para a 6ª fileira em direção à sua torre na 4ª horizontal.'
      },
      { opponent: true, san: 'Rc2+', why: 'Mais um xeque pela coluna c.' },
      {
        san: 'Kb5',
        hint: 'Aproxime o rei da casa b4 para que no próximo xeque a sua torre em d4 possa fechar a ponte!',
        why: '6.Rb5 prepara o golpe final: após 6...Tb2+, a torre entra em b4 cobrindo o xeque e protegendo a coroação!',
        wrongExplain: 'Desça para b5 para que sua torre na 4ª fileira possa bloquear o próximo xeque em b4.'
      },
      { opponent: true, san: 'Rb2+', why: 'Última tentativa de xeque das pretas!' },
      {
        san: 'Rb4',
        hint: 'FECHE A PONTE! Interponha sua torre na 4ª fileira bloqueando definitivamente o xeque!',
        why: '7.Tb4!! A Ponte de Lucena está fechada! Os xeques acabaram e a promoção em b8 é imparável!',
        wrongExplain: 'Agora use a torre que você colocou na 4ª fileira para interpor o xeque em b4!'
      }
    ]
  },

  {
    id: 'final-philidor-defesa',
    title: 'Posição de Philidor — Defesa na 6ª Fileira',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Xadrez Básico — Cap. II, p. 159',
    side: 'b',
    fen: '4k3/R7/8/4PK2/8/8/r7/8 b - - 0 1',
    intro:
      'Jogando de Pretas com um peão a menos! Aplique a genial Defesa de Philidor: mantenha sua torre na 3ª fileira (6ª das brancas) para impedir a passagem do rei inimigo e, assim que o peão avançar, ataque por trás com xeques perpétuos!',
    takeaway:
      'A Defesa de Philidor salva incontáveis finais perdidos: corte o rei na 3ª fileira (sua 6ª relativa) e, quando o peão avançar tirando o abrigo do rei, leve a torre à 1ª fileira para dar xeques incessantes por trás.',
    steps: [
      {
        san: 'Ra6',
        hint: 'Coloque sua torre na 6ª fileira (3ª do ponto de vista das pretas) para impedir que o rei branco avance!',
        why: '1...Ta6! é o lance-chave de Philidor: constrói uma barreira na 6ª fileira que impede o rei branco de progredir à frente do peão.',
        wrongExplain: 'Na Posição de Philidor, você deve primeiro colocar a torre na 6ª horizontal para barrar o avanço do rei branco.'
      },
      { opponent: true, san: 'e6', why: 'Sem conseguir avançar o rei, as brancas empurram o peão para e6 — mas agora o rei branco perdeu o abrigo contra xeques por trás!' },
      {
        san: 'Ra1',
        hint: 'O peão avançou! Agora leve sua torre para a 1ª fileira (bem longe do rei branco) para iniciar xeques por trás!',
        why: '2...Ta1!! Aproveita que o peão em e6 retirou o refúgio do rei branco: agora a torre dará xeques infinitos pela retaguarda, garantindo o empate!',
        wrongExplain: 'Assim que o peão chegar à 6ª fileira, recue a torre para o fundo do tabuleiro (1ª fileira) para dar xeques por trás.'
      },
      { opponent: true, san: 'Kf6', why: 'As brancas ameaçam mate em a8 ou avançar o peão.' },
      {
        san: 'Rf1+',
        hint: 'Comece a chuva de xeques por trás do rei branco!',
        why: '3...Tf1+! O rei branco não tem onde se esconder dos xeques por trás — empate teórico de Philidor assegurado!',
        wrongExplain: 'Dê xeque por trás com a torre na coluna f; o rei branco não consegue fugir dos xeques sem abandonar o peão.'
      }
    ]
  },

  {
    id: 'final-oposicao-rei-peao',
    title: 'Oposição & Regra da 6ª Horizontal',
    category: 'final',
    difficulty: 'Iniciante',
    source: 'Xadrez Básico — Cap. II, p. 132–136',
    side: 'w',
    fen: '4k3/8/8/4K3/4P3/8/8/8 w - - 0 1',
    intro:
      'Como enfatiza D\'Agostini no Capítulo II: "Rei na frente do peão ganha — mas só se conquistar a oposição e a 6ª horizontal!" Conduza seu rei à frente do peão sem cair no empate.',
    takeaway:
      'Nos finais de Rei e Peão contra Rei, nunca empurre o peão cedo demais: leve o rei primeiro até a 6ª fileira conquistando a oposição!',
    steps: [
      {
        san: 'Kf6',
        alt: ['Kd6'],
        hint: 'Não avance o peão ainda! Leve o seu rei para a 6ª horizontal flanqueando o rei preto.',
        why: '1.Rf6! (ou Rd6) invade a 6ª fileira à frente do peão, garantindo a vitória segundo a regra clássica de D\'Agostini.',
        wrongExplain: 'Avançar o peão cedo demais permite ao rei preto tomar a oposição e empatar! Leve seu rei primeiro à 6ª fileira.'
      },
      { opponent: true, san: 'Kf8', why: 'O rei preto tenta ficar em frente ao peão.' },
      {
        san: 'e5',
        hint: 'Agora que seu rei já domina a 6ª fileira, traga o peão para cima!',
        why: '2.e5 aproxima o peão com segurança; com o rei branco já na 6ª fileira, o ganho está assegurado independentemente da oposição.',
        wrongExplain: 'Com o rei já firme na 6ª horizontal, agora é hora de avançar o peão para e5.'
      },
      { opponent: true, san: 'Ke8', why: 'O rei preto tenta bloquear a casa de coroação.' },
      {
        san: 'Ke6',
        hint: 'Tome a oposição direta na frente do rei preto!',
        why: '3.Re6 toma a oposição direta e obriga o rei preto a ceder uma das casas-chave d7 ou f7.',
        wrongExplain: 'Coloque seu rei diretamente em frente ao rei preto (oposição) para forçá-lo a sair do caminho.'
      },
      { opponent: true, san: 'Kd8', why: 'O rei preto é forçado a ceder a casa f7.' },
      {
        san: 'Kf7',
        hint: 'Infiltre o rei na 7ª fileira escoltando a casa de promoção e8!',
        why: '4.Rf7 controla decisivamente e8 — o peão agora marcha livremente até virar dama!',
        wrongExplain: 'Aproveite o lado que o rei preto abandonou e entre em f7 para proteger a casa de promoção e8.'
      }
    ]
  },

  {
    id: 'final-triangulacao-zugzwang',
    title: 'Manobra de Triangulação (Zugzwang)',
    category: 'final',
    difficulty: 'Avançado',
    source: 'Xadrez Básico — Cap. II, p. 149',
    side: 'w',
    fen: '2k5/1p6/pP6/P2K4/8/8/8/8 w - - 0 1',
    intro:
      'Um dos conceitos mais refinados do Capítulo II de Xadrez Básico! Se você jogar direto, as pretas seguram a oposição. Faça um pequeno triângulo com o rei para "perder um tempo" e devolver a posição idêntica com a vez das pretas (zugzwang)!',
    takeaway:
      'A triangulação permite passar a vez ao adversário na mesma posição crítica, colocando-o em zugzwang — quando qualquer lance legal piora a própria posição.',
    steps: [
      {
        san: 'Kd4',
        hint: 'Comece o triângulo recuando o rei um passo em diagonal ou vertical para passar a vez às pretas!',
        why: '1.Rd4! inicia a triangulação (d5 → d4 → e4 → d5): o rei preto só tem duas casas (c8 e d8) e não consegue acompanhar o triângulo.',
        wrongExplain: 'Se 1.Rd6 Rd8 2.Rd5 Rd7!, as pretas mantêm a defesa. Inicie o triângulo recuando o rei para d4!'
      },
      { opponent: true, san: 'Kd8', why: 'O rei preto tenta ficar por perto defendendo d7 e c7.' },
      {
        san: 'Ke4',
        hint: 'Complete o segundo vértice do triângulo mantendo contato com d5!',
        why: '2.Re4! mantém o acesso a d5 enquanto o rei preto continua preso entre c8 e d8.',
        wrongExplain: 'Mova o rei para o outro vértice do triângulo (e4) para voltar a d5 no momento certo.'
      },
      { opponent: true, san: 'Kc8', why: 'O rei preto volta a c8 para vigiar c7.' },
      {
        san: 'Kd5',
        hint: 'Volte exatamente para d5! Agora é a mesma posição inicial — mas com a vez das pretas!',
        why: '3.Rd5! Triangulação perfeita! Agora as pretas estão em zugzwang e são obrigadas a ceder a entrada decisiva em d6 ou c6.',
        wrongExplain: 'Retorne a d5 para concretizar o zugzwang na posição idêntica com a vez do adversário.'
      },
      { opponent: true, san: 'Kd7', why: 'As pretas são forçadas a sair de c8 ou jogar Rd7.' },
      {
        san: 'Kc5',
        hint: 'Contorne pelo outro lado visando capturar os peões pretos da ala da dama!',
        why: '4.Rc5! Agora, tanto após 4...Re6 5.Rc6 quanto após 4...Rd8 5.Rd6, seu rei invade decisivamente a posição adversária e captura os peões pretos!',
        wrongExplain: 'Com o rei preto deslocado para d7, avance para c5 mantendo a pressão sobre o flanco da dama.'
      }
    ]
  },

  // =========================================================================
  // 5. FINAIS DE "UNDERSTANDING CHESS ENDGAMES" (John Nunn — sem repetições)
  // =========================================================================
  {
    id: 'nunn-10a-prokes-rei-ativo',
    title: 'Rei Ativo — Estudo de L. Prokeš (1944)',
    category: 'final',
    difficulty: 'Avançado',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 10 (10a), p. 28',
    side: 'w',
    fen: '7k/8/4K1pp/8/8/6PP/8/8 w - - 0 1',
    intro:
      'A estrutura de peões é totalmente simétrica — sua única vantagem é o Rei mais ativo! Encontre a manobra exata estudada por John Nunn para confinar o rei preto, criar um peão passado e dar xeque-mate após a corrida de promoções!',
    takeaway:
      'Um rei ativo não serve apenas para capturar peões: ele também pode aprisionar o rei inimigo na borda, transformando uma corrida de promoções em rede de xeque-mate!',
    steps: [
      {
        san: 'Kf6',
        hint: 'Não entre em f7 ainda (pois g4 g5 h5 empataria)! Aproxime o rei atacando o peão de g6 diretamente.',
        why: '1.Rf6! é o único lance vencedor: ataca g6 e força o rei preto a ficar preso na borda em h7.',
        wrongExplain: 'Se 1.Rf7? Rh7 2.g4 g5 3.Rf6 h5!, as pretas liquidam os peões e empatam; comece pressionando g6 diretamente com o rei.'
      },
      { opponent: true, san: 'Kh7', why: 'Única defesa (1...g5 2.Rg6 perde ambos os peões).' },
      {
        san: 'g4',
        hint: 'Ganhe espaço na ala do rei preparando para fixar os peões pretos!',
        why: '2.g4 avança para fixar a estrutura e impede que as pretas respirem na ala do rei.',
        wrongExplain: 'Com o rei preto preso em h7, avance o peão de g para restringir a posição adversária.'
      },
      { opponent: true, san: 'g5', why: 'As pretas tentam travar os peões na ala do rei.' },
      {
        san: 'Kf7',
        hint: 'Agora sim! Avance o rei à 7ª fileira trancando definitivamente o rei preto na coluna h.',
        why: '3.Rf7! confina o rei preto em h7 e prepara a refutação surpreendente caso as pretas tentem 3...h5.',
        wrongExplain: 'Antes de empurrar o peão de h, instale seu rei em f7 para cortar todas as fugas do rei preto.'
      },
      { opponent: true, san: 'h5', why: 'As pretas tentam o truque clássico de liquidar o peão de h — mas há uma refutação brilhante!' },
      {
        san: 'h4',
        hint: 'Não capture em h5! Responda com uma ruptura direta criando um peão passado na coluna g!',
        why: '4.h4! Qualquer resposta das pretas cria um peão passado imparável na coluna g enquanto o rei preto permanece vulnerável.',
        wrongExplain: 'Capturar em h5 ou recuar desperdiça a vitória; responda 3...h5 com o golpe temático do peão da coluna h!'
      },
      { opponent: true, san: 'gxh4', why: 'Se 4...Rh6, 5.Rf6! vence; as pretas tentam a corrida de peões.' },
      {
        san: 'g5',
        hint: 'Dispare o seu peão passado na coluna g — ele promoverá com ameaça de mate!',
        why: '5.g5 inicia a corrida vitoriosa; a posição do rei branco em f7 tornará a promoção decisiva.',
        wrongExplain: 'Avance imediatamente o seu peão passado de g rumo à promoção!'
      },
      { opponent: true, san: 'h3', why: 'As pretas correm com o peão passado de h.' },
      {
        san: 'g6+',
        hint: 'Continue empurrando o peão passado com xeque!',
        why: '6.g6+ avança com ganho de tempo dando xeque no rei preto encurralado.',
        wrongExplain: 'Empurre o peão de g com xeque para manter o ritmo da corrida.'
      },
      { opponent: true, san: 'Kh6', why: 'Única casa disponível para o rei preto.' },
      {
        san: 'g7',
        hint: 'A um passo da coroação!',
        why: '7.g7 coloca o peão na 7ª fileira prestes a virar Dama.',
        wrongExplain: 'Leve o peão de g para a 7ª fileira imediatamente.'
      },
      { opponent: true, san: 'h2', why: 'As pretas também chegam à 2ª fileira — mas tarde demais!' },
      {
        san: 'g8=Q',
        hint: 'Promova seu peão para Dama!',
        why: '8.g8=D coroa primeiro! Mesmo que as pretas promovam em seguida, o rei preto em h6 está em rede de mate.',
        wrongExplain: 'Promova o peão de g7 para Dama em g8!'
      },
      { opponent: true, san: 'h1=Q', why: 'As pretas promovem também — mas agora você tem xeque-mate em 1!' },
      {
        san: 'Qg6#',
        hint: 'Aplique o xeque-mate com a Dama apoiada pelo seu Rei ativo em f7!',
        why: '9.Dg6#!! Xeque-mate espetacular do estudo de Prokeš: o Rei em f7 fecha g8, g7 e g6!',
        wrongExplain: 'Aproxime sua nova Dama do rei em h6 com proteção do rei branco em f7 para dar mate imediato!'
      }
    ]
  },

  {
    id: 'nunn-10b-stean-hartston',
    title: 'Rei Ativo & Flexibilidade — Stean × Hartston (1972)',
    category: 'final',
    difficulty: 'Avançado',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 10 (10b), p. 28',
    side: 'w',
    fen: '8/6k1/4p1p1/6Kp/5P2/6P1/7P/8 w - - 0 1',
    intro:
      'Exemplo prático de John Nunn: seu rei em g5 é muito ativo e seus peões são sólidos. Prepare cuidadosamente a ruptura g4 sem ceder contrajogo e infiltre o rei atrás dos peões pretos!',
    takeaway:
      'Em finais de peões, preserve tempos de reserva (1.h3!) para apoiar rupturas centrais e impedir que o rei adversário também fique ativo.',
    steps: [
      {
        san: 'h3',
        hint: 'Prepare um futuro g4 avançando o peão da torre apenas UMA casa (avançar duas travaria a posição!).',
        why: '1.h3! prepara o suporte para g4. (Após 1.h4? Rf7 2.Rh6 Rf6 3.Rh7 Rf7 as brancas não progridem.)',
        wrongExplain: 'Evite avançar h4 ou mover o rei cedo demais — dê apoio exato à futura ruptura g4 com 1.h3!'
      },
      { opponent: true, san: 'Kf7', why: 'Se 1...Rh7, 2.Rf6 vence o peão de e6 na hora.' },
      {
        san: 'Kh6',
        hint: 'Infiltre o rei na ala do rei para impedir o rei preto de chegar a f5.',
        why: '2.Rh6 ameaça penetrar e mantém o rei preto amarrado à defesa de g6.',
        wrongExplain: 'Ative seu rei penetrando na 6ª fileira pela coluna h antes de avançar g4.'
      },
      { opponent: true, san: 'Kf6', why: 'As pretas ameaçam ativar o rei com 3...Rf5.' },
      {
        san: 'g4',
        hint: 'Impeça imediatamente ...Rf5 atacando a cadeia preta com o peão da coluna g!',
        why: '3.g4! controla f5 (mantendo o rei preto fora de jogo) e cria tensão decisiva contra h5.',
        wrongExplain: 'Se não controlar f5 com o peão de g agora, o rei preto se ativa e iguala o final.'
      },
      { opponent: true, san: 'h4', why: 'Melhor tentativa prática (3...hxg4 4.hxg4 Rf7 5.g5 perde facilmente).' },
      {
        san: 'g5+',
        hint: 'Avance o peão com xeque para abrir a casa g7 ao seu rei!',
        why: '4.g5+ empurra o rei preto e libera a infiltração decisiva do seu rei atrás dos peões adversários.',
        wrongExplain: 'Dê xeque com o peão de g para expulsar o rei preto e liberar a casa g7.'
      },
      { opponent: true, san: 'Kf5', why: 'As pretas atacam o peão de f4 buscando contrajogo.' },
      {
        san: 'Kg7',
        hint: 'Ignore f4! Infiltre seu rei em g7 atrás do peão de g6!',
        why: '5.Rg7! Um rei avançado penetra pela retaguarda dos peões inimigos e ganha a corrida de promoção.',
        wrongExplain: 'Não tente defender f4; invada imediatamente g7 para capturar g6 e apoiar seu peão passado!'
      },
      { opponent: true, san: 'Kxf4', why: 'As pretas capturam f4 para criar o próprio peão passado em e.' },
      {
        san: 'Kxg6',
        hint: 'Capture o peão em g6 liberando seu peão passado de g5!',
        why: '6.Rxg6 abre caminho livre para o seu peão de g avançar até a coroação.',
        wrongExplain: 'Capture o peão de g6 para liberar imediatamente seu peão passado.'
      },
      { opponent: true, san: 'e5', why: 'As pretas correm com o peão de e.' },
      {
        san: 'Kf6',
        hint: 'Aproxime seu rei da corrida para apoiar g6 e garantir troca vencedora de damas!',
        why: '7.Rf6! (ou 7.Rh5) prepara 8.g6 e4 9.g7 e3 10.g8=D e1=D 11.Dg4+ forçando a troca de damas e vencendo o final!',
        wrongExplain: 'Aproxime seu rei para f6 acompanhando a promoção de g e controlando a casa e5/g5.'
      }
    ]
  },

  {
    id: 'nunn-11a-ruptura-3x3',
    title: 'Ruptura de Peões Clássica (3 contra 3)',
    category: 'final',
    difficulty: 'Iniciante',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 11 (11a), p. 30',
    side: 'w',
    fen: '8/5ppp/8/p4PPP/8/1k6/8/1K6 w - - 0 3',
    intro:
      'O padrão de ruptura de peões mais famoso do xadrez! As pretas estão com um peão a mais na ala da dama, mas seu rei está longe demais da ala do rei. Sacrifique dois peões para fazer o terceiro promover imparável!',
    takeaway:
      'Na ruptura 3×3 (f5-g5-h5 contra f7-g7-h7), o sacrifício central g6! seguido do peão do lado oposto ao da captura cria um peão passado imparável.',
    steps: [
      {
        san: 'g6',
        hint: 'Sacrifique o peão do MEIO da formação (coluna g) para forçar um peão preto a capturar e abrir caminho!',
        why: '3.g6!! é o golpe clássico da ruptura 3 contra 3: qualquer captura preta permitirá um segundo sacrifício que libera um peão passado.',
        wrongExplain: 'Para romper 3 contra 3 na 5ª fileira, comece sempre avançando o peão central (g6!) para quebrar a barreira preta.'
      },
      { opponent: true, san: 'hxg6', why: 'As pretas capturam com o peão de h (se 3...fxg6, 4.h6! seria o lance espelhado).' },
      {
        san: 'f6',
        hint: 'Agora sacrifique o peão do lado OPOSTO à captura preta para desviar o peão de g7!',
        why: '4.f6!! Se 4...gxf6, o peão de h5 dispara livre até h8; se as pretas não capturarem, 5.fxg7 promove igualmente!',
        wrongExplain: 'Como as pretas capturaram com o peão de h, desvie o peão de g7 sacrificando o peão da coluna f!'
      },
      { opponent: true, san: 'gxf6', why: 'As pretas aceitam o segundo sacrifício — mas a coluna h agora está escancarada!' },
      {
        san: 'h6',
        hint: 'Dispare o peão livre da coluna h rumo à coroação!',
        why: '5.h6! O rei preto em b3 está fora do quadrado — o peão branco promove em h8 com vitória garantida!',
        wrongExplain: 'Agora avance o peão passado da coluna h — nenhuma peça preta consegue alcançá-lo!'
      }
    ]
  },

  {
    id: 'nunn-11b-georgiev-quadrado',
    title: 'Ruptura em Quadrado — Georgiev × Milanović (2008)',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 11 (11b), p. 30',
    side: 'w',
    fen: '8/8/2k2pp1/7p/4KP1P/6P1/8/8 w - - 0 1',
    intro:
      'Outra ruptura típica destacada por John Nunn: provoque a formação de um quadrado de quatro peões na ala do rei e execute o golpe tático que cria um peão passado vencedor!',
    takeaway:
      'Quando quatro peões formam um quadrado bloqueado, um golpe lateral (g4!) rompe a estrutura e garante um peão passado ou a queda dos peões adversários.',
    steps: [
      {
        san: 'f5',
        hint: 'Fixe a estrutura preta avançando o peão de f para atacar g6!',
        why: '1.f5! ataca g6 e força as pretas a responderem 1...g5 (pois 1...gxf5+ 2.Rxf5 ganha facilmente o peão de f6).',
        wrongExplain: 'Inicie o plano de ruptura pressionando g6 com o peão da coluna f.'
      },
      { opponent: true, san: 'g5', why: 'As pretas tentam fechar a ala formando o quadrado de quatro peões (f5, f6, g5, h5).' },
      {
        san: 'g4',
        hint: 'Agora golpeie a base do quadrado avançando o peão de g3!',
        why: '2.g4!! Se 2...hxg4, 3.h5! promove imparável! As pretas não podem aceitar o peão.',
        wrongExplain: 'Use o peão em g3 para atacar h5: se as pretas tomarem em g4, seu peão de h dispara livre até a coroação!'
      },
      { opponent: true, san: 'Kd6', why: 'O rei preto precisa correr de volta para tentar segurar a coluna h.' },
      {
        san: 'gxh5',
        hint: 'Capture o peão de h5 criando dois peões passados/avançados decisivos na coluna h!',
        why: '3.gxh5! (após 3...Re7 4.hxg5 fxg5 5.Rf3 Rf7 6.Rg4 Rf6 7.h6, as brancas ganham todos os peões pretos!).',
        wrongExplain: 'Capture em h5 agora que o rei preto recuou, abrindo caminho para o peão passado da coluna h.'
      }
    ]
  },

  {
    id: 'nunn-11d-brasilia-ruptura',
    title: 'Ruptura Brasileira — Catta Preta × De Andrade (1999)',
    category: 'final',
    difficulty: 'Avançado',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 11 (11d, Brasília 1999), p. 31',
    side: 'b',
    fen: '8/p6k/1p6/4p3/2P1pppp/P1K1P3/5PPP/8 b - - 0 1',
    intro:
      'Uma partida disputada em Brasília (1999) e eternizada por John Nunn! Jogando de Pretas, você tem uma falange de quatro peões na 4ª fileira. Execute a ruptura precisa para criar um peão passado que imobiliza o rei branco!',
    takeaway:
      'Mesmo quando o peão passado criado por uma ruptura não promove sozinho, ele pode amarrar o rei adversário enquanto o seu próprio rei invade e decide a partida.',
    steps: [
      {
        san: 'g3',
        hint: 'Rompa imediatamente a estrutura branca sacrificando o peão de g4 (não mova o rei nem empurre h3 antes)!',
        why: '1...g3!! é a ruptura vencedora indicada por John Nunn: obriga as brancas a abrir a posição na ala do rei.',
        wrongExplain: 'Jogar 1...Rg6? desperdiçaria a vitória (permitindo 2.g3!); golpeie imediatamente a parede branca com 1...g3!'
      },
      { opponent: true, san: 'fxg3', why: 'As brancas capturam tentando conter a avalanche.' },
      {
        san: 'hxg3',
        hint: 'Recapture em g3 ameaçando invadir a 2ª fileira!',
        why: '2...hxg3! mantém a pressão (2...h3? falharia após 3.gxh3).',
        wrongExplain: 'Recapture em g3 com o peão da coluna h para forçar nova troca e liberar o avanço em f3.'
      },
      { opponent: true, san: 'hxg3', why: 'As brancas precisam capturar para não perder em g2.' },
      {
        san: 'f3',
        hint: 'Segundo sacrifício da ruptura! Avance o peão de f4 para desviar o peão branco de g2!',
        why: '3...f3!! destrói o último escudo em g2 e cria um peão passado mortal em f3.',
        wrongExplain: 'Continue a demolição sacrificando o peão de f4 em f3 para abrir passagem ao peão de e4!'
      },
      { opponent: true, san: 'gxf3', why: 'As brancas são obrigadas a capturar em f3.' },
      {
        san: 'exf3',
        hint: 'Recapture criando o peão passado vencedor na coluna f!',
        why: '4...exf3! O peão em f3 amarra completamente o rei branco em d2/e1 enquanto o rei preto marcha livremente para g6-g5-g4 e vence!',
        wrongExplain: 'Recapture com o peão de e4 para cravar o peão passado decisivo em f3!'
      }
    ]
  },

  {
    id: 'nunn-03-peao-torre-canto',
    title: 'O Peão da Torre & O Empate no Canto',
    category: 'final',
    difficulty: 'Iniciante',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 3 (The Rook\'s Pawn), p. 14',
    side: 'b',
    fen: '8/4k3/8/5K1P/8/8/8/8 b - - 0 1',
    intro:
      'Regra fundamental de finais (Cap. 3): o peão da torre (colunas a ou h) é a grande exceção! Jogando de Pretas, você NÃO precisa de oposição — basta alcançar o canto h8 para forçar o empate por rei afogado!',
    takeaway:
      'Contra um peão da torre, se o rei defensor alcançar a casa de coroação (h8 ou a8) ou apenas prender o rei adversário na coluna h, o empate é 100% garantido.',
    steps: [
      {
        san: 'Kf7',
        hint: 'Corra imediatamente em direção à coluna h (o canto h8 é sua fortaleza inexpugnável!).',
        why: '1...Rf7! é o único lance que empata (1...Rd6? 2.Rf6! corta o rei preto para sempre).',
        wrongExplain: 'Não se afaste da ala do rei! Aproxime-se imediatamente do peão da torre indo para f7.'
      },
      { opponent: true, san: 'Kg5', why: 'As brancas tentam impedir sua chegada ao canto.' },
      {
        san: 'Kg7',
        hint: 'Continue marchando direto para a frente do peão da torre!',
        why: '2...Rg7 garante a chegada à coluna h (h7 e h8).',
        wrongExplain: 'Mova o rei para g7 rumo à casa salvadora h8!'
      },
      { opponent: true, san: 'h6+', why: 'As brancas dão xeque tentando empurrá-lo para longe.' },
      {
        san: 'Kh7',
        hint: 'Entre na coluna h bloqueando o peão na cara dele!',
        why: '3...Rh7 bloqueia o peão e garante o controle absoluto do canto h8.',
        wrongExplain: 'Fique diretamente à frente do peão na coluna h (h7 ou h8) — jamais abandone o canto!'
      },
      { opponent: true, san: 'Kh5', why: 'As brancas tentam expulsar seu rei de h7.' },
      {
        san: 'Kh8',
        hint: 'Recue exatamente para o canto h8!',
        why: '4...Rh8! instala o rei na casa de promoção; as brancas não têm como tirá-lo sem afogar.',
        wrongExplain: 'Recue para o canto h8 — lá seu rei é inexpulsável!'
      },
      { opponent: true, san: 'Kg6', why: 'As brancas avançam tentando forçar a vitória.' },
      {
        san: 'Kg8',
        hint: 'Oscile calmamente entre h8 e g8!',
        why: '5...Rg8 mantém contato com o canto h8; se 6.h7+ Rh8, o próximo lance 7.Rh6 será rei afogado!',
        wrongExplain: 'Mantenha o rei preso às casas g8 e h8 sem nunca sair da 8ª fileira.'
      },
      { opponent: true, san: 'h7+', why: 'Última tentativa das brancas.' },
      {
        san: 'Kh8',
        hint: 'Volte ao canto h8 selando o empate teórico!',
        why: '6...Rh8! Empate completo: se 7.Rh6 é rei afogado, e se o rei branco sair de g6 o peão cai!',
        wrongExplain: 'Entre em h8 para forçar o empate imediato por rei afogado ou queda do peão.'
      }
    ]
  },

  {
    id: 'nunn-05-ombreada-shouldering',
    title: 'Ombreada ("Shouldering Away")',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 5 (Shouldering Away), p. 18',
    side: 'w',
    fen: '8/8/3k4/5K2/7P/8/8/8 w - - 0 1',
    intro:
      'Se você empurrar 1.h5? agora, o rei preto chega a f8 e empata no canto! Use a técnica clássica da "Ombreada" (Cap. 5): use o corpo do seu próprio Rei para barrar fisicamente o rei preto longe da ala do rei!',
    takeaway:
      'Na "Ombreada" (Shouldering Away), mover o rei para bloquear o caminho do rei inimigo vale mais do que avançar o peão imediatamente.',
    steps: [
      {
        san: 'Kf6',
        hint: 'NÃO avance o peão ainda (1.h5? Re7 2.Rg6 Rf8 empata)! Use seu rei para cortar a passagem do rei preto pela casa e7!',
        why: '1.Rf6!! é a perfeita "Ombreada": impede 1...Re7 e mantém o rei preto barrado para fora da zona de empate em g8/h8.',
        wrongExplain: 'Avançar 1.h5? permite ao rei preto correr para e7-f8 e empatar no canto! Use seu rei em f6 para dar uma "ombreada" nele.'
      },
      { opponent: true, san: 'Kd7', why: 'Barrado em e7, o rei preto tenta contornar pela 7ª fileira.' },
      {
        san: 'Kf7',
        hint: 'Continue dando a ombreada! Impeça o rei preto de alcançar e8 ou e7 avançando o rei para a 7ª fileira!',
        why: '2.Rf7! sela definitivamente e8, e7 e e6 — o rei preto jamais chegará ao canto h8!',
        wrongExplain: 'Mantenha o bloqueio físico com seu rei em f7 para cortar o rei preto da coluna e.'
      },
      { opponent: true, san: 'Kd6', why: 'Sem passagem, o rei preto não consegue se aproximar do peão de h.' },
      {
        san: 'h5',
        hint: 'Agora que o rei preto está definitivamente bloqueado fora da zona de empate, dispare o peão!',
        why: '3.h5! Vitória fácil: o rei branco controla g8/h8 e escolta o peão da torre até a promoção!',
        wrongExplain: 'Com o rei adversário bloqueado à distância, agora sim é hora de avançar o peão de h!'
      }
    ]
  },

  {
    id: 'nunn-06-geometria-reti',
    title: 'Geometria do Rei — Estudo Imortal de Réti (1921)',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 6 (King Geometry), p. 20',
    side: 'w',
    fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1',
    intro:
      'O estudo de final mais célebre da história do xadrez! Parece impossível alcançar o peão preto de h5, mas no tabuleiro uma diagonal tem o MESMO número de lances que uma linha reta! Persiga DOIS objetivos ao mesmo tempo andando na diagonal!',
    takeaway:
      'A Geometria de Réti ensina uma verdade mágica do xadrez: o rei percorre a diagonal no mesmo tempo da reta, podendo ameaçar duas metas distantes simultaneamente!',
    steps: [
      {
        san: 'Kg7',
        hint: 'Não corra em linha reta pela coluna h! Caminhe na DIAGONAL para se aproximar do peão de h5 e do seu próprio peão c6 ao mesmo tempo!',
        why: '1.Rg7!! inicia a caminhada diagonal mágica de Réti: aproxima-se simultaneamente do peão preto de h e do peão branco em c6.',
        wrongExplain: 'Em linha reta pela coluna h você nunca alcança o peão preto. Ande em diagonal (Rg7!) perseguindo os dois objetivos juntos!'
      },
      { opponent: true, san: 'h4', why: 'As pretas disparam com o peão passado de h.' },
      {
        san: 'Kf6',
        hint: 'Continue na diagonal! Agora você ameaça tanto alcançar o peão de h quanto apoiar c6-c7-c8!',
        why: '2.Rf6! Se 2...h3, 3.Re7! Rb6 4.Rd7 promove junto; por isso as pretas precisam perder tempo parando c6.',
        wrongExplain: 'Mantenha a marcha diagonal (Rf6!) ameaçando entrar em e7 para escoltar seu peão de c6.'
      },
      { opponent: true, san: 'Kb6', why: 'As pretas precisam atacar c6 antes que seu rei o proteja (2...h3 3.Re7 empata).' },
      {
        san: 'Ke5',
        hint: 'Mais um passo diagonal! Ameaça 4.Rd6 protegendo c6 e ainda entra no quadrado do peão de h!',
        why: '3.Re5!! A beleza pura de Réti: se 3...h3, 4.Rd6! promove junto; se 3...Rxc6, seu rei alcança o peão de h!',
        wrongExplain: 'Continue em diagonal para e5 — de lá você ameaça defender c6 com Rd6 E entrar no quadrado do peão de h!'
      },
      { opponent: true, san: 'Kxc6', why: 'As pretas capturam c6 para evitar sua promoção.' },
      {
        san: 'Kf4',
        hint: 'Agora entre no quadrado do peão de h para capturá-lo e garantir o empate milagroso!',
        why: '4.Rf4!! O rei branco entrou no quadrado do peão preto (h4-h1) e o capturará facilmente — o empate imortal de Richard Réti!',
        wrongExplain: 'Desça para f4 entrando no quadrado do peão de h4 para segurar o empate!'
      }
    ]
  },

  {
    id: 'nunn-13-oposicao-distante',
    title: 'Oposição Distante (Defesa Exata)',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 13 (Distant Opposition), p. 34',
    side: 'b',
    fen: '8/3k4/8/8/8/3P4/4K3/8 b - - 0 1',
    intro:
      'Quando os reis ainda estão longe, tomar a casa certa à distância decide o final! Jogando de Pretas com um peão a menos, tome a Oposição Distante (número ímpar de casas vazias entre os reis na mesma coluna) para segurar o empate!',
    takeaway:
      'Na Oposição Distante, deixar um número ímpar de casas (3 ou 5) entre os reis na mesma coluna permite converter a defesa em oposição direta assim que o rei inimigo avançar.',
    steps: [
      {
        san: 'Ke8',
        hint: 'Não vá para e6 (perderia a oposição!). Coloque seu rei na mesma coluna do rei branco deixando 5 casas vazias (número ímpar) entre eles!',
        why: '1...Re8!! toma a Oposição Distante (e8 × e2 = 5 casas entre eles). Assim, a cada passo do rei branco, você espelha e garante a oposição direta!',
        wrongExplain: 'Aproximar direto para e6 ou d6 cede a oposição às brancas! Recue para a 8ª fileira na mesma coluna do rei branco (oposição distante).'
      },
      { opponent: true, san: 'Ke3', why: 'As brancas avançam tentando conquistar as casas-chave à frente do peão.' },
      {
        san: 'Ke7',
        hint: 'Espelhe o avanço mantendo um número ímpar de casas (agora 3) entre os reis!',
        why: '2...Re7! mantém a oposição distante (e7 × e3 = 3 casas vazias), impedindo qualquer infiltração branca.',
        wrongExplain: 'Mantenha-se na mesma coluna com 3 casas de distância (Re7!) para conservar a oposição.'
      },
      { opponent: true, san: 'Ke4', why: 'As brancas dão mais um passo tentando tomar a oposição.' },
      {
        san: 'Ke6',
        hint: 'Agora converta em Oposição Direta (1 casa vazia entre os reis)!',
        why: '3...Re6! Oposição direta conquistada! O rei branco não consegue invadir à frente do peão — empate teórico assegurado!',
        wrongExplain: 'Fique diretamente em frente ao rei branco em e6 (1 casa entre os reis) para travar o avanço!'
      }
    ]
  },

  {
    id: 'nunn-26-bispo-cor-errada',
    title: 'Peão da Torre e Bispo da Cor Errada',
    category: 'final',
    difficulty: 'Iniciante',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 26 (Wrong Bishop), p. 64',
    side: 'b',
    fen: '8/5k2/8/6KP/8/5B2/8/8 b - - 0 1',
    intro:
      'Um dos finais teóricos mais famosos do xadrez! As brancas têm um Bispo inteiro e um peão a mais — mas o bispo anda em casas CLARAS e a casa de coroação h8 é ESCURA! Corra para h8 e prove que o bispo da cor errada não consegue vencer!',
    takeaway:
      'Bispo + Peão da Torre só vencem se o bispo controlar a cor da casa de promoção (ou se o rei defensor for impedido de alcançar o canto). Com o bispo da cor errada, o canto é empate absoluto!',
    steps: [
      {
        san: 'Kg7',
        hint: 'Corra imediatamente rumo ao canto seguro h8 (casa escura, invisível para o bispo branco de casas claras)!',
        why: '1...Rg7! garante a entrada no canto h8 antes que as brancas consigam bloquear o acesso.',
        wrongExplain: 'A única salvação é alcançar o canto h8 (casa escura) — avance direto para g7!'
      },
      { opponent: true, san: 'h6+', why: 'As brancas avançam o peão dando xeque.' },
      {
        san: 'Kh8',
        alt: ['Kh7'],
        hint: 'Entre definitivamente no canto escuro h8!',
        why: '2...Rh8! Como o bispo branco só anda em casas claras, ele jamais poderá dar xeque em h8 para expulsar seu rei!',
        wrongExplain: 'Ocupe o canto h8 imediatamente — o bispo de casas claras não consegue atacá-lo lá.'
      },
      { opponent: true, san: 'Kg6', why: 'As brancas aproximam o rei tentando encurralá-lo.' },
      {
        san: 'Kg8',
        hint: 'Oscile apenas entre h8 e g8!',
        why: '3...Rg8 mantém o rei colado à fortaleza de h8.',
        wrongExplain: 'Fique entre h8 e g8 — qualquer tentativa branca de tirar g8 levará ao afogamento!'
      },
      { opponent: true, san: 'Bd5+', why: 'O bispo tenta expulsar seu rei com xeque em casas claras.' },
      {
        san: 'Kh8',
        hint: 'Volte tranquilamente para o abrigo inatacável em h8!',
        why: '4...Rh8! Fortaleza completa: o bispo de casas claras nunca controla h8, logo as brancas só conseguem afogar seu rei ou perder o peão — empate teórico!',
        wrongExplain: 'Recue para a casa escura h8 — lá o bispo branco jamais poderá incomodá-lo!'
      }
    ]
  },

  {
    id: 'nunn-51-empate-vancura',
    title: 'Defesa de Vančura (Torre + Peão da Torre × Torre)',
    category: 'final',
    difficulty: 'Avançado',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 51 (Vančura Draw), p. 120',
    side: 'b',
    fen: 'R7/5k2/P7/1K6/8/8/5r2/8 b - - 0 1',
    intro:
      'Além de Philidor, existe um segundo empate fundamental nos finais de torres: a Defesa de Vančura (1924)! Quando a torre branca está na frente do peão da torre (a6), ataque o peão LATERALMENTE pela 6ª fileira para impedir que o rei branco escape!',
    takeaway:
      'Na Defesa de Vančura, atacar o peão de a6 lateralmente (Tf6!) obriga o rei branco a ficar vigiando o peão — se o peão avançar para a7, a torre preta volta para a6 e os xeques laterais garantem o empate.',
    steps: [
      {
        san: 'Rf6',
        hint: 'Coloque sua torre na 6ª fileira atacando o peão de a6 LATERALMENTE de longe (evitando que o rei branco se abrigue)!',
        why: '1...Tf6!! é o lance clássico de Vančura: ataca o peão de a6 à distância e mantém a coluna f pronta para xeques laterais.',
        wrongExplain: 'A ideia de Vančura é atacar o peão de a6 lateralmente pela 6ª fileira a partir da coluna f!'
      },
      { opponent: true, san: 'a7', why: 'As brancas avançam o peão para a 7ª fileira tentando libertar a torre de a8.' },
      {
        san: 'Rf5+',
        hint: 'Dê xeque lateral no rei branco para mantê-lo longe do peão!',
        why: '2...Tf5+! inicia os xeques laterais à distância, obrigando o rei branco a escolher uma casa menos ativa.',
        wrongExplain: 'Antes de voltar à coluna a, dê xeque lateral no rei branco pela 5ª fileira!'
      },
      { opponent: true, san: 'Kb6', why: 'O rei branco tenta se aproximar do peão de a7.' },
      {
        san: 'Rf6+',
        hint: 'Mais um xeque lateral impedindo o rei branco de entrar em b7!',
        why: '3...Tf6+ empurra o rei branco para longe de a7 sem ceder o controle da 6ª fileira.',
        wrongExplain: 'Continue os xeques laterais na 6ª fileira para impedir o rei branco de apoiar a promoção.'
      },
      { opponent: true, san: 'Kc5', why: 'O rei branco tenta escapar dos xeques descendo.' },
      {
        san: 'Ra6',
        hint: 'Agora coloque sua torre atrás do peão em a6, paralisando totalmente a torre branca em a8!',
        why: '4...Ta6! Empate técnico de Vančura garantido: o peão está bloqueado por trás e a torre branca fica presa em a8 para sempre!',
        wrongExplain: 'Com o rei branco afastado para c5, passe sua torre para a6 atacando o peão por trás!'
      }
    ]
  },

  {
    id: 'nunn-97-afogamento-salvador',
    title: 'A Torre Louca (Rei Afogado Salvador)',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 97 (Stalemate), p. 220',
    side: 'b',
    fen: '7k/5Q2/6P1/7K/8/8/r7/8 b - - 0 1',
    intro:
      'Capítulo de Ideias Táticas de John Nunn! Você está enfrentando Dama + peão em g6 contra apenas uma Torre, com mate ameaçado em f8 e h7. Observe que seu rei em h8 não tem nenhuma casa — use a "Torre Louca" para forçar o Rei Afogado!',
    takeaway:
      'Quando seu rei está completamente sem movimentos, uma peça restante pode se tornar uma "peça louca" (desperado) oferecendo-se em sacrifício com xeques infinitos: se for capturada, é Rei Afogado!',
    steps: [
      {
        san: 'Ra5+',
        hint: 'Dê xeque com a torre pela 5ª fileira — sem deixar tempo para as brancas aplicarem mate!',
        why: '1...Ta5+! salva imediatamente a partida mantendo a iniciativa com xeque enquanto seu rei em h8 está sem casas.',
        wrongExplain: 'Qualquer lance sem xeque leva mate imediato em f8 ou h7! Dê xeque no rei branco pela 5ª fileira.'
      },
      { opponent: true, san: 'Kh6', why: 'As brancas sobem o rei ameaçando Dg7# e Dh7#!' },
      {
        san: 'Rh5+',
        hint: 'Sacrifique a torre bem na cara do rei branco! Note que o peão branco em g6 BLOQUEIA a dama branca de capturar em h5!',
        why: '2...Th5+!! O golpe genial do Rei Afogado: a dama branca em f7 está bloqueada pelo próprio peão de g6, então após 3.Rxh5 o rei preto em h8 fica 100% AFOGADO (empate)!',
        wrongExplain: 'Ofereça sua torre em sacrifício dando xeque em h5: se o rei branco capturar, seu rei em h8 fica afogado!'
      },
      { opponent: true, san: 'Kxh5', why: 'Ao capturar a torre, o rei preto em h8 fica sem nenhum lance legal — EMPATE POR REI AFOGADO!' }
    ]
  },

  {
    id: 'nunn-99-subpromocao-cavalo',
    title: 'Subpromoção Salvadora (Promover para Cavalo!)',
    category: 'final',
    difficulty: 'Intermediário',
    source: 'Understanding Chess Endgames (John Nunn) — Cap. 99 (Underpromotion), p. 224',
    side: 'w',
    fen: '8/5P2/4q1k1/8/8/7p/7P/7K w - - 0 1',
    intro:
      'Nem sempre promover para Dama é a melhor escolha! Se você jogar 1.f8=D?? aqui, leva mate imediato com 1...De1+ 2.Df1 Dxf1#! Encontre a subpromoção tática que vira completamente a partida!',
    takeaway:
      'A subpromoção para Cavalo (f8=C+!) é a única peça que faz movimentos diferentes da Dama — frequentemente decidindo finais com garfos reais sobre Rei e Dama!',
    steps: [
      {
        san: 'f8=N+',
        hint: 'NÃO promova para Dama (senão leva mate em e1)! Promova seu peão para uma peça que dê XEQUE e ataque a dama preta em e6 ao mesmo tempo!',
        why: '1.f8=C+!! Subpromoção genial com Garfo Real: dá xeque no rei em g6 e ataca a dama em e6 ao mesmo tempo, evitando o mate em e1!',
        wrongExplain: 'Promover para Dama (f8=D??) permite 1...De1+ seguido de mate! Escolha a subpromoção que dá xeque com garfo sobre Rei e Dama.'
      },
      { opponent: true, san: 'Kg5', why: 'O rei preto precisa sair do xeque, abandonando a dama.' },
      {
        san: 'Nxe6+',
        hint: 'Capture a dama adversária com xeque selando a vitória!',
        why: '2.Cxe6+ captura a dama com xeque e garante a vitória limpa graças à subpromoção para Cavalo!',
        wrongExplain: 'Agora capture a dama preta em e6 com seu novo Cavalo!'
      }
    ]
  }
];
