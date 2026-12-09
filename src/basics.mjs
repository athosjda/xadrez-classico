import { decodeNotation } from './coach.mjs';

const PIECES_INFO = [
  {
    type: 'p',
    name: 'Peão',
    points: '1',
    pt: '(sem letra)',
    fig: '♙',
    en: '(sem letra)',
    img: 'assets/pieces/wP.png',
    defaultSq: 'e2',
    moveSummary: 'Avança 1 casa para a frente (ou 2 casas no seu 1º movimento, saindo da 2ª/7ª fileira). Captura sempre 1 casa na diagonal à frente.',
    tip: 'D\'Agostini lembra: peões são a "alma do xadrez" — eles nunca recuam, por isso cada avanço cria espaço mas deixa casas atrás sem proteção.'
  },
  {
    type: 'n',
    name: 'Cavalo',
    points: '3',
    pt: 'C',
    fig: '♘',
    en: 'N',
    img: 'assets/pieces/wN.png',
    defaultSq: 'e4',
    moveSummary: 'Move-se em formato de "L" (2 casas em uma direção + 1 na perpendicular). É a única peça capaz de saltar sobre outras peças.',
    tip: 'No centro (ex.: e4) o cavalo controla 8 casas; no canto (ex.: a1) apenas 2! Teste clicar em e4 e depois em a1 para ver a diferença.'
  },
  {
    type: 'b',
    name: 'Bispo',
    points: '3',
    pt: 'B',
    fig: '♗',
    en: 'B',
    img: 'assets/pieces/wB.png',
    defaultSq: 'd4',
    moveSummary: 'Percorre quantas casas livres quiser em diagonal. Cada bispo fica preso para sempre à cor de casa onde começou a partida.',
    tip: 'Em posições abertas, o "Par de Bispos" (um em casas claras e outro em escuras) domina o tabuleiro inteiro (Xadrez Básico, Cap. V).'
  },
  {
    type: 'r',
    name: 'Torre',
    points: '5',
    pt: 'T',
    fig: '♖',
    en: 'R',
    img: 'assets/pieces/wR.png',
    defaultSq: 'd4',
    moveSummary: 'Move-se em linha reta (horizontal ou vertical) por quantas casas livres houver. Participa do roque junto com o Rei.',
    tip: 'Torres brilham em colunas abertas (sem peões) e são devastadoras quando invadem a 7ª fileira adversária!'
  },
  {
    type: 'q',
    name: 'Dama',
    points: '9',
    pt: 'D',
    fig: '♕',
    en: 'Q',
    img: 'assets/pieces/wQ.png',
    defaultSq: 'd4',
    moveSummary: 'A peça mais poderosa: combina os movimentos da Torre (linhas retas) e do Bispo (diagonais) por quantas casas livres desejar.',
    tip: 'Evite expor a Dama cedo demais na abertura — peças menores inimigas podem atacá-la e ganhar tempos preciosos de desenvolvimento.'
  },
  {
    type: 'k',
    name: 'Rei',
    points: '∞',
    pt: 'R',
    fig: '♔',
    en: 'K',
    img: 'assets/pieces/wK.png',
    defaultSq: 'e4',
    moveSummary: 'Move-se 1 casa em qualquer direção, mas nunca pode entrar em uma casa atacada pelo adversário. No roque, move 2 casas para o lado.',
    tip: 'Na abertura e meio-jogo proteja o Rei (roque!). No final, sem damas, o Rei vira uma peça de ataque valendo ~4 pontos!'
  }
];

const NOTATION_EXAMPLES = [
  { move: 'e4', note: 'Peão avança' },
  { move: 'Cf3', note: 'Cavalo desenvolve' },
  { move: 'Bxf7+', note: 'Captura com xeque' },
  { move: 'O-O', note: 'Roque curto' },
  { move: 'O-O-O', note: 'Roque longo' },
  { move: 'exd5', note: 'Peão captura' },
  { move: 'Tbg7#', note: 'Desambiguação + mate' },
  { move: 'e8=D+', note: 'Promoção + xeque' },
  { move: 'Re7', note: 'Rei em PT (não Torre!)' }
];

const GLOSSARY_ITEMS = [
  ['Cravada', 'Quando uma peça não pode (ou não deve) se mover porque deixaria o Rei em xeque ou uma peça mais valiosa desprotegida atrás dela.'],
  ['Garfo (Ataque Duplo)', 'Uma única peça ataca dois ou mais alvos adversários ao mesmo tempo — muito comum com Cavalos e Peões.'],
  ['Desvio', 'Sacrifício ou ameaça que obriga uma peça defensora a abandonar a casa ou linha que ela estava protegendo (como Db8+ na Partida da Ópera).'],
  ['Peça Sobrecarregada', 'Peça adversária que tenta defender dois alvos ao mesmo tempo e não consegue proteger ambos se um for atacado.'],
  ['Xeque Descoberto / Duplo', 'Mover uma peça libera o ataque de outra peça que estava atrás dela. Se ambas derem xeque juntas, é Xeque Duplo — só o Rei pode se mover!'],
  ['Fianqueto', 'Desenvolver o bispo na grande diagonal após avançar o peão de cavalo 1 casa (ex.: g6 + Bg7 na Siciliana Dragão e Índia do Rei).'],
  ['Oposição', 'Nos finais de reis, ficar frente a frente ao rei adversário com 1 casa vazia entre eles — quem NÃO tem a vez ganha o controle da passagem.'],
  ['Zugzwang', 'Posição em que qualquer lance legal piora a própria situação — quem tem a obrigação de jogar acaba perdendo (tema da Triangulação).']
];

function computePieceReach(type, sq) {
  const file = sq.charCodeAt(0) - 97;
  const rank = Number(sq[1]) - 1; // 0..7
  const moves = new Set();
  const captures = new Set();

  const add = (f, r, targetSet = moves) => {
    if (f >= 0 && f < 8 && r >= 0 && r < 8) {
      targetSet.add('abcdefgh'[f] + (r + 1));
    }
  };

  if (type === 'p') {
    if (rank < 7) add(file, rank + 1);
    if (rank === 1) add(file, rank + 2);
    if (rank < 7) {
      add(file - 1, rank + 1, captures);
      add(file + 1, rank + 1, captures);
    }
  } else if (type === 'n') {
    for (const [df, dr] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) {
      add(file + df, rank + dr);
    }
  } else if (type === 'k') {
    for (let df = -1; df <= 1; df++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (df || dr) add(file + df, rank + dr);
      }
    }
  } else {
    const dirs = [];
    if (type === 'b' || type === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    if (type === 'r' || type === 'q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    for (const [df, dr] of dirs) {
      for (let step = 1; step < 8; step++) {
        const nf = file + df * step;
        const nr = rank + dr * step;
        if (nf < 0 || nf >= 8 || nr < 0 || nr >= 8) break;
        add(nf, nr);
      }
    }
  }
  return { moves, captures };
}

export function mountBasicsView(container) {
  if (container.dataset.mounted === 'true') return;
  container.dataset.mounted = 'true';

  container.innerHTML = `
    <div class="basics-nav-pills" role="navigation" aria-label="Seções de conceitos básicos">
      <a href="#sec-pecas" class="filter-pill active">♟️ Peças, Valores &amp; Movimentos</a>
      <a href="#sec-notacao" class="filter-pill">📝 Notação Algébrica &amp; Decodificador</a>
      <a href="#sec-tabuleiro" class="filter-pill">🗺️ Tabuleiro &amp; Coordenadas</a>
      <a href="#sec-regras" class="filter-pill">✨ Regras Especiais &amp; Empates</a>
      <a href="#sec-principios" class="filter-pill">🧭 Princípios &amp; Glossário</a>
    </div>

    <!-- SECTION 1: PIECES, VALUES & INTERACTIVE MOVEMENT SIMULATOR -->
    <section id="sec-pecas" class="card basics-section">
      <div class="label">CAPÍTULO I · AS PEÇAS E SEUS MOVIMENTOS</div>
      <h2>Valor das peças e simulador interativo de movimentos</h2>
      <p class="muted-small" style="margin-top:6px">
        Escolha qualquer peça abaixo e clique em qualquer casa do tabuleiro para testar seu alcance em tempo real (compare o centro com os cantos!).
      </p>

      <div class="basics-two-col">
        <div class="sim-col">
          <div id="sim-piece-tabs" class="sim-piece-tabs"></div>
          <div id="sim-board" class="mini-board" aria-label="Simulador de movimento das peças"></div>
          <div id="sim-caption" class="sim-caption"></div>
        </div>

        <div class="table-col">
          <div id="sim-piece-card" class="piece-spotlight"></div>

          <table class="basics-table" aria-label="Tabela de valor e siglas das peças">
            <thead>
              <tr>
                <th>Peça</th>
                <th>Valor</th>
                <th>PT</th>
                <th>Figura</th>
                <th>EN</th>
              </tr>
            </thead>
            <tbody>
              ${PIECES_INFO.map(
                (p) => `
                <tr data-piece-row="${p.type}" class="piece-row-click">
                  <td><span class="tbl-piece"><img src="${p.img}" alt="">${p.name}</span></td>
                  <td><strong>${p.points}</strong></td>
                  <td><code>${p.pt}</code></td>
                  <td class="fig-cell">${p.fig}</td>
                  <td><code>${p.en}</code></td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
          <p class="muted-small" style="margin-top:8px">
            <strong>Dica de trocas:</strong> 1 Dama (9) vale quase 2 Torres (10); 1 Torre (5) vale mais que 1 Bispo ou Cavalo (3) — essa diferença de 2 pontos chama-se <em>qualidade</em>.
          </p>
        </div>
      </div>
    </section>

    <!-- SECTION 2: ALGEBRAIC NOTATION GUIDE & INTERACTIVE DECODER -->
    <section id="sec-notacao" class="card basics-section">
      <div class="label">COMO LER QUALQUER LANCE SEM CONFUSÃO</div>
      <h2>Notação Algébrica (Português × Figuras × Inglês)</h2>

      <div class="alert-trap">
        <strong>⚠️ Por que a notação às vezes confunde? Atenção à letra <code>R</code>!</strong>
        <p>
          Na notação oficial brasileira (<strong>Português</strong>), <code>R</code> significa <strong>Rei</strong> (<code>Re7</code> = Rei vai para e7) e <code>T</code> significa <strong>Torre</strong> (<code>Te7</code>).
          Já na notação internacional (<strong>Inglês</strong>, usada em muitos sites), <code>R</code> significa <strong>Rook (Torre)</strong> e o Rei é <code>K</code> (King)!
        </p>
        <p style="margin-top:6px">
          💡 <strong>Solução prática neste app:</strong> você pode trocar o seletor <strong>Notação</strong> na barra superior a qualquer momento para <strong>Figuras (<code>♔♕♖♗♘</code>)</strong> — assim <code>♚e7</code> e <code>♜e7</code> nunca se confundem!
        </p>
      </div>

      <div class="basics-two-col" style="margin-top:16px">
        <div>
          <h3>Símbolos essenciais da notação</h3>
          <table class="basics-table compact">
            <thead>
              <tr><th>Símbolo</th><th>Significado</th><th>Exemplo</th></tr>
            </thead>
            <tbody>
              <tr><td><code>e4</code> (sem letra)</td><td>Lance de <strong>Peão</strong> (peões não usam letra)</td><td><code>e4</code> = peão vai para e4</td></tr>
              <tr><td><code>R D T B C</code></td><td>Inicial da peça em Português</td><td><code>Cf3</code> = Cavalo vai para f3</td></tr>
              <tr><td><code>x</code></td><td><strong>Captura</strong> de peça adversária</td><td><code>Bxf7</code> = Bispo captura em f7</td></tr>
              <tr><td><code>exd5</code></td><td>Peão da coluna <code>e</code> captura em <code>d5</code></td><td>Peão sempre informa coluna de saída na captura</td></tr>
              <tr><td><code>+</code></td><td><strong>Xeque</strong> ao rei adversário</td><td><code>Df3+</code> = Dama vai a f3 dando xeque</td></tr>
              <tr><td><code>#</code></td><td><strong>Xeque-mate</strong> (fim de jogo)</td><td><code>Td8#</code> = Torre em d8 dá mate</td></tr>
              <tr><td><code>O-O</code> / <code>O-O-O</code></td><td><strong>Roque curto</strong> / <strong>Roque longo</strong></td><td><code>5.O-O</code> = roque na ala do rei</td></tr>
              <tr><td><code>=D</code></td><td><strong>Promoção</strong> de peão na última fileira</td><td><code>e8=D</code> = peão vira Dama em e8</td></tr>
              <tr><td><code>Tbg7</code></td><td><strong>Desambiguação</strong> (2 peças iguais alcançam g7)</td><td>A Torre da coluna <code>b</code> vai para g7</td></tr>
              <tr><td><code>1.</code> vs <code>1...</code></td><td>Número do lance: 1 ponto = Brancas; 3 pontos = Pretas</td><td><code>1.e4</code> (brancas) · <code>1...c5</code> (pretas)</td></tr>
              <tr><td><code>!</code> <code>!!</code> <code>?</code> <code>??</code></td><td>Avaliação: bom, brilhante, erro, erro grave</td><td><code>Db8+!!</code> = lance brilhante</td></tr>
            </tbody>
          </table>
        </div>

        <div>
          <h3>Decodificador interativo de notação</h3>
          <p class="muted-small">Clique em um exemplo ou digite qualquer lance para traduzir peça por peça:</p>

          <div class="decoder-chips" id="decoder-chips">
            ${NOTATION_EXAMPLES.map(
              (ex) => `<button type="button" class="chip-btn" data-decode="${ex.move}"><code>${ex.move}</code> <span>${ex.note}</span></button>`
            ).join('')}
          </div>

          <div class="decoder-input-row">
            <input id="decoder-input" type="text" value="Bxf7+" placeholder="Ex.: Cf3, Tbg7#, exd5, O-O, e8=D+" aria-label="Lance em notação algébrica">
            <button id="decoder-btn" type="button" class="primary-btn">Traduzir</button>
          </div>
          <div id="decoder-output" class="decoder-output"></div>

          <div class="book-note">
            <strong>📖 Sobre a notação no livro <em>Xadrez Básico</em> (1954):</strong>
            <p>
              Orfeu D'Agostini escreveu o livro na antiga <strong>Notação Descritiva</strong> (ex.: <code>1.P4R P4R 2.C3BR C3BD</code> — "Peão na 4ª casa do Rei"). Neste WebApp, todas as partidas do livro foram convertidas para a <strong>Notação Algébrica moderna</strong> (<code>1.e4 e5 2.Cf3 Cc6</code>), adotada oficialmente pela FIDE.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 3: BOARD COORDINATES & ZONES -->
    <section id="sec-tabuleiro" class="card basics-section">
      <div class="label">GEOGRAFIA DO TABULEIRO</div>
      <h2>Coordenadas, Centro e Alas (Clique em qualquer casa)</h2>
      <div class="basics-two-col">
        <div class="sim-col">
          <div class="zone-toggles" id="zone-toggles">
            <button type="button" class="filter-pill active" data-zone="center">Centro (d4, e4, d5, e5)</button>
            <button type="button" class="filter-pill" data-zone="wings">Ala da Dama × Ala do Rei</button>
            <button type="button" class="filter-pill" data-zone="diagonals">Grandes Diagonais</button>
          </div>
          <div id="coord-board" class="mini-board" aria-label="Explorador de coordenadas do tabuleiro"></div>
        </div>
        <div class="coord-info-col">
          <div id="coord-readout" class="coord-readout"></div>
          <ul class="basics-list">
            <li><strong>Colunas (verticais):</strong> letras de <code>a</code> até <code>h</code> (da esquerda para a direita na visão das Brancas).</li>
            <li><strong>Fileiras / Horizontais:</strong> números de <code>1</code> até <code>8</code>. As Brancas começam nas fileiras 1 e 2; as Pretas nas fileiras 7 e 8.</li>
            <li><strong>Regra da casa clara:</strong> ao montar um tabuleiro físico, a casa do canto inferior direito (<code>h1</code> para as Brancas, <code>a8</code> para as Pretas) é sempre <strong>clara</strong>, e a Dama começa sempre na casa da sua própria cor (<code>d1</code> clara, <code>d8</code> escura).</li>
            <li><strong>Centro Clássico (d4, e4, d5, e5):</strong> quem controla o centro garante maior mobilidade para todas as peças.</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- SECTION 4: SPECIAL RULES & DRAWS -->
    <section id="sec-regras" class="card basics-section">
      <div class="label">REGRAS ESPECIAIS &amp; FINAIS DE PARTIDA</div>
      <h2>Roque, En Passant, Promoção e Tipos de Empate</h2>
      <div class="rules-grid">
        <div class="rule-box">
          <h3>🏰 Roque (<code>O-O</code> e <code>O-O-O</code>)</h3>
          <p>Único lance em que duas peças se movem juntas: o Rei anda 2 casas em direção à Torre e a Torre salta para o outro lado dele.</p>
          <ul>
            <li>Rei e Torre escolhida ainda não podem ter se movido;</li>
            <li>As casas entre eles devem estar vazias;</li>
            <li>O Rei não pode estar em xeque, passar por casa atacada ou cair em xeque.</li>
          </ul>
        </div>
        <div class="rule-box">
          <h3>⚡ Captura <em>En Passant</em></h3>
          <p>Quando um peão adversário avança <strong>2 casas</strong> no seu primeiro lance e para exatamente ao lado do seu peão (na 5ª fileira das Brancas ou 4ª das Pretas), você pode capturá-lo "ao passar" na casa que ele pulou — <strong>somente no lance imediatamente seguinte</strong>.</p>
        </div>
        <div class="rule-box">
          <h3>👑 Promoção do Peão</h3>
          <p>Ao alcançar a última fileira adversária (8ª para Brancas, 1ª para Pretas), o peão é obrigatoriamente trocado por <strong>Dama, Torre, Bispo ou Cavalo</strong> da mesma cor — mesmo que você já tenha uma Dama no tabuleiro!</p>
        </div>
        <div class="rule-box">
          <h3>🤝 Os 5 Tipos de Empate</h3>
          <ul>
            <li><strong>Rei Afogado (Pat):</strong> quem tem a vez não está em xeque, mas não possui nenhum lance legal.</li>
            <li><strong>Repetição Tripla:</strong> a mesma posição exata ocorre 3 vezes.</li>
            <li><strong>Material Insuficiente:</strong> ex.: Rei contra Rei, Rei+Bispo ou Rei+Cavalo contra Rei.</li>
            <li><strong>Regra dos 50 Lances:</strong> 50 lances completos sem captura nem movimento de peão.</li>
            <li><strong>Comum Acordo:</strong> ambos os jogadores aceitam empatar.</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- SECTION 5: GOLDEN PRINCIPLES & TACTICAL GLOSSARY -->
    <section id="sec-principios" class="card basics-section">
      <div class="label">FUNDAMENTOS DE XADREZ BÁSICO (ORFEU D'AGOSTINI)</div>
      <h2>Princípios de ouro e glossário tático</h2>
      <div class="principles-strip">
        <div class="principle-item"><b>1. Domine o centro</b><span>Ocupe ou controle d4, e4, d5 e e5 desde os primeiros lances.</span></div>
        <div class="principle-item"><b>2. Desenvolva peças menores</b><span>Tire Cavalos e Bispos antes de lançar a Dama ou avançar muitos peões.</span></div>
        <div class="principle-item"><b>3. Proteja o Rei cedo</b><span>Faça o roque rapidamente para tirar o Rei das colunas centrais.</span></div>
        <div class="principle-item"><b>4. Não perca tempos</b><span>Evite mover a mesma peça várias vezes na abertura sem necessidade tática.</span></div>
        <div class="principle-item"><b>5. Conecte as Torres</b><span>Coloque as Torres em colunas abertas ou apoiando rupturas centrais.</span></div>
        <div class="principle-item"><b>6. Ative o Rei no final</b><span>Quando as Damas saem do tabuleiro, o Rei deve marchar ao centro!</span></div>
      </div>

      <h3 style="margin-top:20px;margin-bottom:10px">Glossário tático usado nas aulas</h3>
      <div class="glossary-grid">
        ${GLOSSARY_ITEMS.map(
          ([term, def]) => `<div class="glossary-item"><strong>${term}</strong><p>${def}</p></div>`
        ).join('')}
      </div>
    </section>
  `;

  // ---- Interactive 1: Piece Movement Simulator ----
  let simPiece = PIECES_INFO[1]; // Start on Knight (visually super instructive!)
  let simSq = simPiece.defaultSq;

  function renderSim() {
    const tabsEl = container.querySelector('#sim-piece-tabs');
    tabsEl.replaceChildren(
      ...PIECES_INFO.map((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sim-tab' + (p.type === simPiece.type ? ' active' : '');
        b.innerHTML = `<img src="${p.img}" alt=""><span>${p.name}</span>`;
        b.onclick = () => {
          simPiece = p;
          simSq = p.defaultSq;
          renderSim();
        };
        return b;
      })
    );

    const { moves, captures } = computePieceReach(simPiece.type, simSq);
    const boardEl = container.querySelector('#sim-board');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 64; i++) {
      const f = i % 8;
      const r = 7 - Math.floor(i / 8);
      const sq = 'abcdefgh'[f] + (r + 1);
      const isDark = (Math.floor(i / 8) + f) % 2 === 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'sq' +
        (isDark ? ' dark' : '') +
        (sq === simSq ? ' selected' : '') +
        (moves.has(sq) ? ' target' : '') +
        (captures.has(sq) ? ' sim-capture' : '');
      btn.setAttribute('aria-label', `Colocar ${simPiece.name} em ${sq}`);
      btn.innerHTML =
        (f === 0 ? `<small>${r + 1}</small>` : '') +
        (r === 0 ? `<em>${'abcdefgh'[f]}</em>` : '') +
        (sq === simSq ? `<img src="${simPiece.img}" alt="">` : '');
      btn.onclick = () => {
        // Keep pawn off rank 1 or 8 for realistic demo
        if (simPiece.type === 'p' && (r === 0 || r === 7)) return;
        simSq = sq;
        renderSim();
      };
      frag.append(btn);
    }
    boardEl.replaceChildren(frag);

    const totalReach = moves.size + captures.size;
    container.querySelector('#sim-caption').innerHTML =
      simPiece.type === 'p'
        ? `<strong>${simPiece.name} em ${simSq}:</strong> avança para <strong>${[...moves].join(', ')}</strong> (pontos verdes) e captura em <strong>${[...captures].join(', ') || '—'}</strong> (anéis âmbar). Clique em outra casa (fileiras 2–7) para testar!`
        : `<strong>${simPiece.name} em ${simSq}:</strong> controla <strong>${totalReach} casas</strong>. Clique em qualquer casa do tabuleiro para mover a peça e ver o alcance mudar!`;

    container.querySelector('#sim-piece-card').innerHTML = `
      <div class="spot-head">
        <img src="${simPiece.img}" alt="">
        <div>
          <h3>${simPiece.name} · Valor: ${simPiece.points === '∞' ? 'Incalculável (∞)' : `${simPiece.points} ${simPiece.points === '1' ? 'ponto' : 'pontos'}`}</h3>
          <span class="muted-small">Notação: PT <code>${simPiece.pt}</code> · Figura <strong>${simPiece.fig}</strong> · EN <code>${simPiece.en}</code></span>
        </div>
      </div>
      <p>${simPiece.moveSummary}</p>
      <p class="spot-tip">💡 ${simPiece.tip}</p>
    `;

    container.querySelectorAll('[data-piece-row]').forEach((row) => {
      row.classList.toggle('active-row', row.dataset.pieceRow === simPiece.type);
    });
  }

  container.querySelectorAll('[data-piece-row]').forEach((row) => {
    row.onclick = () => {
      const found = PIECES_INFO.find((p) => p.type === row.dataset.pieceRow);
      if (found) {
        simPiece = found;
        simSq = found.defaultSq;
        renderSim();
      }
    };
  });

  // ---- Interactive 2: Notation Decoder ----
  const decInput = container.querySelector('#decoder-input');
  const decOut = container.querySelector('#decoder-output');

  function runDecode(val) {
    const res = decodeNotation(val);
    if (!res) {
      decOut.innerHTML = `<p class="muted-small">Não reconheci "<strong>${val}</strong>". Tente exemplos como <code>Cf3</code>, <code>Bxf7+</code>, <code>exd5</code>, <code>O-O</code>, <code>Tbg7#</code> ou <code>e8=D+</code>.</p>`;
      return;
    }
    decOut.innerHTML = `
      <div class="dec-summary"><strong>${res.input}</strong> → ${res.summary}</div>
      <ul class="dec-parts">
        ${res.parts.map((p) => `<li><code>${p.token}</code> — ${p.desc}</li>`).join('')}
      </ul>
    `;
  }

  container.querySelector('#decoder-btn').onclick = () => runDecode(decInput.value);
  decInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runDecode(decInput.value);
  });
  container.querySelectorAll('[data-decode]').forEach((btn) => {
    btn.onclick = () => {
      decInput.value = btn.dataset.decode;
      runDecode(btn.dataset.decode);
    };
  });

  // ---- Interactive 3: Coordinate Explorer ----
  let activeZone = 'center';
  let activeCoordSq = 'e4';

  function renderCoordBoard() {
    const boardEl = container.querySelector('#coord-board');
    const frag = document.createDocumentFragment();
    const centerSet = new Set(['d4', 'e4', 'd5', 'e5']);
    const extendedCenter = new Set(['c3', 'd3', 'e3', 'f3', 'c4', 'f4', 'c5', 'f5', 'c6', 'd6', 'e6', 'f6']);

    for (let i = 0; i < 64; i++) {
      const f = i % 8;
      const r = 7 - Math.floor(i / 8);
      const sq = 'abcdefgh'[f] + (r + 1);
      const isDark = (Math.floor(i / 8) + f) % 2 === 1;
      const btn = document.createElement('button');
      btn.type = 'button';

      let zoneClass = '';
      if (activeZone === 'center') {
        if (centerSet.has(sq)) zoneClass = ' zone-strong';
        else if (extendedCenter.has(sq)) zoneClass = ' zone-soft';
      } else if (activeZone === 'wings') {
        zoneClass = f < 4 ? ' zone-qwing' : ' zone-kwing';
      } else if (activeZone === 'diagonals') {
        if (f === r || f + r === 7) zoneClass = ' zone-strong';
      }

      btn.className = 'sq' + (isDark ? ' dark' : '') + zoneClass + (sq === activeCoordSq ? ' selected' : '');
      btn.innerHTML =
        (f === 0 ? `<small>${r + 1}</small>` : '') +
        (r === 0 ? `<em>${'abcdefgh'[f]}</em>` : '') +
        (sq === activeCoordSq ? `<span class="coord-dot">${sq}</span>` : '');
      btn.onclick = () => {
        activeCoordSq = sq;
        renderCoordBoard();
      };
      frag.append(btn);
    }
    boardEl.replaceChildren(frag);

    const fileChar = activeCoordSq[0];
    const rankNum = Number(activeCoordSq[1]);
    const fIdx = fileChar.charCodeAt(0) - 97;
    const isLight = (fIdx + rankNum) % 2 === 1;
    const wing = fIdx < 4 ? 'Ala da Dama (colunas a–d)' : 'Ala do Rei (colunas e–h)';
    const isCenter = centerSet.has(activeCoordSq)
      ? 'Faz parte do <strong>Centro Clássico</strong>!'
      : extendedCenter.has(activeCoordSq)
        ? 'Faz parte do <strong>Centro Ampliado</strong>.'
        : 'Casa lateral / de flanco.';

    container.querySelector('#coord-readout').innerHTML = `
      <div class="coord-badge">${activeCoordSq}</div>
      <div>
        <strong>Casa ${activeCoordSq}</strong> · Coluna <code>${fileChar}</code>, Fileira <code>${rankNum}</code> (${isLight ? 'casa clara' : 'casa escura'})<br>
        <span class="muted-small">${wing} · ${isCenter}</span>
      </div>
    `;
  }

  container.querySelectorAll('[data-zone]').forEach((btn) => {
    btn.onclick = () => {
      activeZone = btn.dataset.zone;
      container.querySelectorAll('[data-zone]').forEach((b) => b.classList.toggle('active', b === btn));
      renderCoordBoard();
    };
  });

  // Smooth nav pill highlight
  container.querySelectorAll('.basics-nav-pills a').forEach((link) => {
    link.onclick = () => {
      container.querySelectorAll('.basics-nav-pills a').forEach((a) => a.classList.toggle('active', a === link));
    };
  });

  renderSim();
  runDecode('Bxf7+');
  renderCoordBoard();
}
