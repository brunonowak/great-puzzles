/* ============================================
   Great Puzzles from the Past — Lens Puzzle Engine
   Peek through a magnifying lens to see the image,
   then swap tiles to solve the puzzle from memory.
   ============================================ */

class LensPuzzle {
    constructor(board, imageUrl, gridSize, onMove, onWin) {
        this.board = board;
        this.imageUrl = imageUrl;
        this.gridSize = gridSize;
        this.onMove = onMove;
        this.onWin = onWin;
        this.tiles = [];
        this.positions = [];   // positions[gridPos] = tileId
        this.selectedPos = null;
        this.solved = false;
        this.lensEl = null;
        this.tileSize = 0;

        this._boundMove = this._onPointerMove.bind(this);
        this._boundEnd = this._onPointerEnd.bind(this);
    }

    async init() {
        this._setup();
        this._shuffle();
        this._render();
        this._createLens();
        this._bindEvents();
    }

    _setup() {
        const total = this.gridSize * this.gridSize;
        this.positions = Array.from({ length: total }, (_, i) => i);
    }

    _shuffle() {
        // Fisher-Yates shuffle
        for (let i = this.positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.positions[i], this.positions[j]] = [this.positions[j], this.positions[i]];
        }
        // Ensure not already solved
        if (this.positions.every((v, i) => v === i)) {
            [this.positions[0], this.positions[1]] = [this.positions[1], this.positions[0]];
        }
    }

    _render() {
        this.board.innerHTML = '';
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.gridTemplateRows = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.position = 'relative';
        this.board.style.overflow = 'hidden';

        const boardSize = this._getBoardSize();
        this.board.style.width = boardSize + 'px';
        this.board.style.height = boardSize + 'px';

        this.tileSize = Math.floor((boardSize - (this.gridSize + 1) * 2) / this.gridSize);
        this.tiles = [];

        for (let pos = 0; pos < this.gridSize * this.gridSize; pos++) {
            const tileId = this.positions[pos];
            const origRow = Math.floor(tileId / this.gridSize);
            const origCol = tileId % this.gridSize;

            const tile = document.createElement('div');
            tile.className = 'puzzle-tile lens-tile';
            tile.style.width = this.tileSize + 'px';
            tile.style.height = this.tileSize + 'px';
            tile.style.backgroundImage = `url('${this.imageUrl}')`;
            tile.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;
            tile.style.backgroundPosition = `-${origCol * this.tileSize}px -${origRow * this.tileSize}px`;

            tile.addEventListener('click', () => this._onTileTap(pos));
            tile.addEventListener('touchend', (e) => {
                e.preventDefault();
                this._onTileTap(pos);
            });

            tile.dataset.pos = pos;
            this.tiles[pos] = tile;
            this.board.appendChild(tile);
        }
    }

    _createLens() {
        this.lensEl = document.createElement('div');
        this.lensEl.className = 'lens-circle';
        // Start off-screen
        this.lensEl.style.left = '-200px';
        this.lensEl.style.top = '-200px';
        this.board.appendChild(this.lensEl);
    }

    _bindEvents() {
        this.board.addEventListener('touchmove', this._boundMove, { passive: false });
        this.board.addEventListener('touchstart', this._boundMove, { passive: false });
        this.board.addEventListener('mousemove', this._boundMove);
        this.board.addEventListener('touchend', this._boundEnd);
        this.board.addEventListener('mouseleave', this._boundEnd);
    }

    _onPointerMove(e) {
        if (this.solved) return;
        e.preventDefault();
        const touch = e.touches ? e.touches[0] : e;
        const rect = this.board.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        const size = 140;
        this.lensEl.style.left = (x - size / 2) + 'px';
        this.lensEl.style.top = (y - size / 2) + 'px';
    }

    _onPointerEnd() {
        if (this.solved) return;
        this.lensEl.style.left = '-200px';
        this.lensEl.style.top = '-200px';
    }

    _onTileTap(pos) {
        if (this.solved) return;

        if (this.selectedPos === null) {
            // First tile selected
            this.selectedPos = pos;
            this.tiles[pos].classList.add('selected');
        } else if (this.selectedPos === pos) {
            // Deselect
            this.tiles[pos].classList.remove('selected');
            this.selectedPos = null;
        } else {
            // Swap the two tiles
            const pos1 = this.selectedPos;
            const pos2 = pos;

            [this.positions[pos1], this.positions[pos2]] =
                [this.positions[pos2], this.positions[pos1]];

            this._updateTileAt(pos1);
            this._updateTileAt(pos2);

            this.tiles[pos1].classList.remove('selected');
            this.selectedPos = null;

            this.onMove();
            this._updateCorrectMarkers();
            this._checkWin();
        }
    }

    _updateCorrectMarkers() {
        for (let pos = 0; pos < this.positions.length; pos++) {
            if (this.positions[pos] === pos) {
                this.tiles[pos].classList.add('correct');
            } else {
                this.tiles[pos].classList.remove('correct');
            }
        }
    }

    _updateTileAt(pos) {
        const tileId = this.positions[pos];
        const origRow = Math.floor(tileId / this.gridSize);
        const origCol = tileId % this.gridSize;
        this.tiles[pos].style.backgroundPosition =
            `-${origCol * this.tileSize}px -${origRow * this.tileSize}px`;
    }

    _getBoardSize() {
        const container = this.board.parentElement;
        const maxWidth = container.clientWidth - 32;
        const maxHeight = container.clientHeight - 80;
        return Math.min(maxWidth, maxHeight, 500);
    }

    _checkWin() {
        if (this.positions.every((tileId, pos) => tileId === pos)) {
            this.solved = true;
            // Remove lens darkness — reveal full image
            if (this.lensEl) {
                this.lensEl.style.boxShadow = 'none';
                this.lensEl.style.border = 'none';
            }
            setTimeout(() => this.onWin(), 500);
        }
    }

    destroy() {
        this.board.removeEventListener('touchmove', this._boundMove);
        this.board.removeEventListener('touchstart', this._boundMove);
        this.board.removeEventListener('mousemove', this._boundMove);
        this.board.removeEventListener('touchend', this._boundEnd);
        this.board.removeEventListener('mouseleave', this._boundEnd);
        this.board.innerHTML = '';
        this.tiles = [];
        this.lensEl = null;
    }
}
