/* ============================================
   Great Puzzles from the Past — Slider Puzzle Engine
   Classic 15-puzzle: slide tiles into empty space
   ============================================ */

class SliderPuzzle {
    constructor(board, imageUrl, gridSize, onMove, onWin) {
        this.board = board;
        this.imageUrl = imageUrl;
        this.gridSize = gridSize;
        this.onMove = onMove;
        this.onWin = onWin;
        this.tiles = [];       // DOM elements
        this.positions = [];   // current tile order (index = position, value = tile id)
        this.emptyPos = 0;     // position of empty tile
        this.solved = false;
    }

    async init() {
        this._createBoard();
        this._shuffle();
        this._render();
    }

    _createBoard() {
        const total = this.gridSize * this.gridSize;
        // positions[i] = which tile is at position i
        // tile 0..total-2 are image tiles, total-1 is the empty tile
        this.positions = Array.from({ length: total }, (_, i) => i);
        this.emptyPos = total - 1;
    }

    _shuffle() {
        // Perform random valid moves to ensure solvability
        const total = this.gridSize * this.gridSize;
        const numMoves = total * 40; // plenty of shuffling

        for (let i = 0; i < numMoves; i++) {
            const neighbors = this._getNeighbors(this.emptyPos);
            const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
            // Swap
            this.positions[this.emptyPos] = this.positions[randomNeighbor];
            this.positions[randomNeighbor] = total - 1;
            this.emptyPos = randomNeighbor;
        }

        // Make sure it's not already solved
        if (this._isSolved()) {
            // Do a few more moves
            for (let i = 0; i < 10; i++) {
                const neighbors = this._getNeighbors(this.emptyPos);
                const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
                this.positions[this.emptyPos] = this.positions[randomNeighbor];
                this.positions[randomNeighbor] = total - 1;
                this.emptyPos = randomNeighbor;
            }
        }
    }

    _getNeighbors(pos) {
        const row = Math.floor(pos / this.gridSize);
        const col = pos % this.gridSize;
        const neighbors = [];
        if (row > 0) neighbors.push(pos - this.gridSize); // up
        if (row < this.gridSize - 1) neighbors.push(pos + this.gridSize); // down
        if (col > 0) neighbors.push(pos - 1); // left
        if (col < this.gridSize - 1) neighbors.push(pos + 1); // right
        return neighbors;
    }

    _render() {
        this.board.innerHTML = '';
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.gridTemplateRows = `repeat(${this.gridSize}, 1fr)`;

        const boardSize = this._getBoardSize();
        this.board.style.width = boardSize + 'px';
        this.board.style.height = boardSize + 'px';

        const tileSize = Math.floor((boardSize - (this.gridSize + 1) * 2) / this.gridSize);
        const total = this.gridSize * this.gridSize;
        this.tiles = [];

        for (let pos = 0; pos < total; pos++) {
            const tileId = this.positions[pos];
            const tile = document.createElement('div');

            if (tileId === total - 1) {
                // Empty tile
                tile.className = 'puzzle-tile empty';
                tile.style.width = tileSize + 'px';
                tile.style.height = tileSize + 'px';
            } else {
                // Image tile
                const origRow = Math.floor(tileId / this.gridSize);
                const origCol = tileId % this.gridSize;

                tile.className = 'puzzle-tile';
                tile.style.width = tileSize + 'px';
                tile.style.height = tileSize + 'px';
                tile.style.backgroundImage = `url('${this.imageUrl}')`;
                tile.style.backgroundSize = `${tileSize * this.gridSize}px ${tileSize * this.gridSize}px`;
                tile.style.backgroundPosition = `-${origCol * tileSize}px -${origRow * tileSize}px`;
                tile.style.cursor = 'pointer';

                tile.addEventListener('click', () => this._slideTile(pos));
                tile.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    this._slideTile(pos);
                });
            }

            tile.dataset.pos = pos;
            this.tiles[pos] = tile;
            this.board.appendChild(tile);
        }
    }

    _getBoardSize() {
        const container = this.board.parentElement;
        const maxWidth = container.clientWidth - 32;
        const maxHeight = container.clientHeight - 80;
        return Math.min(maxWidth, maxHeight, 500);
    }

    _slideTile(pos) {
        if (this.solved) return;

        // Check if the clicked tile is adjacent to empty
        const neighbors = this._getNeighbors(this.emptyPos);
        if (!neighbors.includes(pos)) return;

        // Swap positions
        this.positions[this.emptyPos] = this.positions[pos];
        this.positions[pos] = this.gridSize * this.gridSize - 1;

        const oldEmpty = this.emptyPos;
        this.emptyPos = pos;

        // Re-render (swap DOM elements visually)
        this._render();

        this.onMove();

        if (this._isSolved()) {
            this.solved = true;
            // Show the last tile briefly, then trigger win
            const emptyTile = this.tiles[this.emptyPos];
            if (emptyTile) {
                const total = this.gridSize * this.gridSize;
                const tileSize = parseInt(emptyTile.style.width);
                const origRow = Math.floor((total - 1) / this.gridSize);
                const origCol = (total - 1) % this.gridSize;
                emptyTile.classList.remove('empty');
                emptyTile.style.backgroundImage = `url('${this.imageUrl}')`;
                emptyTile.style.backgroundSize = `${tileSize * this.gridSize}px ${tileSize * this.gridSize}px`;
                emptyTile.style.backgroundPosition = `-${origCol * tileSize}px -${origRow * tileSize}px`;
            }
            setTimeout(() => this.onWin(), 500);
        }
    }

    _isSolved() {
        return this.positions.every((tileId, pos) => tileId === pos);
    }

    destroy() {
        this.board.innerHTML = '';
        this.tiles = [];
    }
}
