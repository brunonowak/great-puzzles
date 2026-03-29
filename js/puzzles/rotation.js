/* ============================================
   Great Puzzles from the Past — Rotation Puzzle Engine
   Tap tiles to rotate them into correct orientation
   ============================================ */

class RotationPuzzle {
    constructor(board, imageUrl, gridSize, onMove, onWin) {
        this.board = board;
        this.imageUrl = imageUrl;
        this.gridSize = gridSize;
        this.onMove = onMove;
        this.onWin = onWin;
        this.tiles = [];
        this.rotations = []; // degrees for each tile (0, 90, 180, 270)
        this.solved = false;
    }

    async init() {
        await this._loadImage();
        this._createTiles();
        this._randomizeRotations();
        this._render();
    }

    _loadImage() {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                this.image = img;
                resolve();
            };
            img.onerror = () => {
                // Fallback: use image URL directly in CSS (no canvas manipulation needed)
                this.image = null;
                resolve();
            };
            img.src = this.imageUrl;
        });
    }

    _createTiles() {
        const total = this.gridSize * this.gridSize;
        this.rotations = new Array(total).fill(0);
    }

    _randomizeRotations() {
        const angles = [90, 180, 270];
        let allCorrect = true;

        for (let i = 0; i < this.rotations.length; i++) {
            const angle = angles[Math.floor(Math.random() * angles.length)];
            this.rotations[i] = angle;
            if (angle !== 0) allCorrect = false;
        }

        // Make sure at least some tiles are wrong
        if (allCorrect) {
            this.rotations[0] = 90;
            this.rotations[this.rotations.length - 1] = 180;
        }
    }

    _render() {
        this.board.innerHTML = '';
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.gridTemplateRows = `repeat(${this.gridSize}, 1fr)`;

        // Calculate tile size
        const boardSize = this._getBoardSize();
        this.board.style.width = boardSize + 'px';
        this.board.style.height = boardSize + 'px';

        const tileSize = Math.floor((boardSize - (this.gridSize + 1) * 2) / this.gridSize);

        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const index = row * this.gridSize + col;
                const tile = document.createElement('div');
                tile.className = 'puzzle-tile';
                tile.style.width = tileSize + 'px';
                tile.style.height = tileSize + 'px';
                tile.style.backgroundImage = `url('${this.imageUrl}')`;
                tile.style.backgroundSize = `${tileSize * this.gridSize}px ${tileSize * this.gridSize}px`;
                tile.style.backgroundPosition = `-${col * tileSize}px -${row * tileSize}px`;
                tile.style.transform = `rotate(${this.rotations[index]}deg)`;

                tile.addEventListener('click', () => this._rotateTile(index, tile));
                tile.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    this._rotateTile(index, tile);
                });

                this.tiles[index] = tile;
                this.board.appendChild(tile);
            }
        }
    }

    _getBoardSize() {
        const container = this.board.parentElement;
        const maxWidth = container.clientWidth - 32;
        const maxHeight = container.clientHeight - 80;
        return Math.min(maxWidth, maxHeight, 500);
    }

    _rotateTile(index, tile) {
        if (this.solved) return;

        this.rotations[index] = (this.rotations[index] + 90) % 360;
        tile.style.transform = `rotate(${this.rotations[index]}deg)`;

        // Mark correct tiles
        if (this.rotations[index] === 0) {
            tile.classList.add('correct');
        } else {
            tile.classList.remove('correct');
        }

        this.onMove();
        this._checkWin();
    }

    _checkWin() {
        const won = this.rotations.every(r => r === 0);
        if (won) {
            this.solved = true;
            // Brief delay for the last rotation animation to finish
            setTimeout(() => this.onWin(), 400);
        }
    }

    destroy() {
        this.board.innerHTML = '';
        this.tiles = [];
    }
}
