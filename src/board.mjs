import { PIECE_NAMES } from './coach.mjs';

const PIECE_SRC = (piece) => `assets/pieces/${piece.color}${piece.type.toUpperCase()}.png`;

export class ChessBoard {
  constructor(container, { onSquareClick, onMoveAttempt }) {
    this.container = container;
    this.onSquareClick = onSquareClick;
    this.onMoveAttempt = onMoveAttempt;
    this.flipped = false;
    this.dragging = null;
    this.ghost = null;
    this._bindDragHandlers();
  }

  _bindDragHandlers() {
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging || !this.ghost) return;
      this.ghost.style.left = `${e.clientX}px`;
      this.ghost.style.top = `${e.clientY}px`;
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.dragging) return;
      const { from, startX, startY } = this.dragging;
      this.dragging = null;
      if (this.ghost) {
        this.ghost.remove();
        this.ghost = null;
      }
      const movedDist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (movedDist < 8) return; // treat as normal click

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const sqEl = el?.closest?.('[data-square]');
      const to = sqEl?.dataset?.square;
      if (to && to !== from && this.onMoveAttempt) {
        this.onMoveAttempt(from, to);
      }
    });
  }

  render({
    game,
    flipped = false,
    selected = null,
    legalTargets = [],
    lastMove = null,
    arrows = [],
    badge = null,      // { square, text, kind: 'bom'|'okay'|'ruim'|'erro', title }
    flashError = null, // { from, to }
    revealSquares = null, // { from, to }
    focusSquare = null, // single square subtle coaching highlight (Clube level)
    interactive = true,
    playerTurnOnly = null // 'w' | 'b' | null
  }) {
    this.flipped = flipped;
    const legalMap = new Map(legalTargets.map((m) => [m.to, m]));
    const inCheckTurn = game.isCheck() ? game.turn() : null;

    const rawSquares = game
      .board()
      .flat()
      .map((piece, i) => ({
        piece,
        sq: 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8))
      }));

    if (flipped) rawSquares.reverse();

    const fragment = document.createDocumentFragment();

    rawSquares.forEach(({ piece, sq }, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.square = sq;

      const isDark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
      const classes = ['sq'];
      if (isDark) classes.push('dark');
      if (sq === selected) classes.push('selected');
      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) classes.push('last');
      if (legalMap.has(sq)) {
        classes.push(piece || legalMap.get(sq).captured ? 'target-capture' : 'target');
      }
      if (piece && piece.type === 'k' && piece.color === inCheckTurn) classes.push('in-check');
      if (flashError && (flashError.from === sq || flashError.to === sq)) classes.push('flash-error');
      if (revealSquares && (revealSquares.from === sq || revealSquares.to === sq)) classes.push('reveal-sq');
      if (focusSquare && focusSquare === sq) classes.push('hint-focus');

      btn.className = classes.join(' ');
      btn.setAttribute(
        'aria-label',
        sq + (piece ? ` ${PIECE_NAMES[piece.type]} das ${piece.color === 'w' ? 'brancas' : 'pretas'}` : ' vazia')
      );

      if (i % 8 === 0) {
        const rank = document.createElement('small');
        rank.textContent = sq[1];
        btn.append(rank);
      }
      if (i >= 56) {
        const file = document.createElement('em');
        file.textContent = sq[0];
        btn.append(file);
      }

      if (piece) {
        const img = document.createElement('img');
        img.alt = '';
        img.src = PIECE_SRC(piece);
        img.draggable = false;
        btn.append(img);
      }

      if (badge && badge.square === sq) {
        const b = document.createElement('span');
        b.className = `move-badge badge-${badge.kind}`;
        b.textContent = badge.text;
        if (badge.title) btn.title = badge.title;
        btn.append(b);
      }

      if (interactive) {
        btn.addEventListener('click', () => this.onSquareClick?.(sq));
        if (piece && (!playerTurnOnly || piece.color === playerTurnOnly) && piece.color === game.turn()) {
          btn.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            this.dragging = { from: sq, startX: e.clientX, startY: e.clientY };
            const ghost = document.createElement('img');
            ghost.src = PIECE_SRC(piece);
            ghost.className = 'drag-ghost';
            ghost.style.left = `${e.clientX}px`;
            ghost.style.top = `${e.clientY}px`;
            document.body.append(ghost);
            this.ghost = ghost;
          });
        }
      }

      fragment.append(btn);
    });

    this.container.replaceChildren(fragment);

    if (arrows && arrows.length) {
      this._renderArrows(arrows);
    }
  }

  _renderArrows(arrows) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 800 800');
    svg.setAttribute('aria-hidden', 'true');

    const center = (sq) => {
      const file = sq.charCodeAt(0) - 97;
      const row = 8 - Number(sq[1]);
      return [(this.flipped ? 7 - file : file) * 100 + 50, (this.flipped ? 7 - row : row) * 100 + 50];
    };

    svg.innerHTML = arrows
      .map(({ from, to, color = '#176b54', opacity = 0.9 }) => {
        const [x, y] = center(from);
        const [tx, ty] = center(to);
        const dx = tx - x;
        const dy = ty - y;
        const len = Math.hypot(dx, dy);
        if (len < 10) return '';
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const end = len - 10;
        return `<g transform="translate(${x} ${y}) rotate(${angle})" fill="${color}" opacity="${opacity}">
          <path stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" d="M 18 -7 H ${end - 28} V -18 L ${end} 0 L ${end - 28} 18 V 7 H 18 Z"/>
        </g>`;
      })
      .join('');

    this.container.append(svg);
  }
}
