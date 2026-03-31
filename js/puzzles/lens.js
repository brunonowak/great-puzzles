/* ============================================
   Great Puzzles from the Past — Image Hole Puzzle
   Inspired by Pandora's Box "Image Hole" mechanic.

   The image is hidden behind solid darkness.
   Pieces in the tray show the image through
   IRREGULAR clip-path shapes (circles, diamonds,
   crosses, stars, etc). The board has NO grid lines.
   Drag a piece over the board — it snaps when
   close to its correct position, revealing that
   region of the image through its unique shape.
   ============================================ */

class LensPuzzle {
    constructor(board, tray, imageUrl, gridSize, onMove, onWin) {
        this.board = board;
        this.tray = tray;
        this.imageUrl = imageUrl;
        this.gridSize = gridSize;
        this.onMove = onMove;
        this.onWin = onWin;
        this.pieces = [];
        this.placed = new Set();
        this.solved = false;
        this.dragState = null;
        this.boardRect = null;
        this.tileSize = 0;
        this.boardSize = 0;
        this.pieceDefs = []; // { index, row, col, shape }

        this._boundDragMove = this._onDragMove.bind(this);
        this._boundDragEnd = this._onDragEnd.bind(this);
    }

    async init() {
        this.tray.classList.add('active');
        this._buildBoard();
        this._buildPieceDefs();
        this._buildTrayPieces();
        this._bindGlobalEvents();
    }

    /* --- Shapes: clip-path polygons for variety --- */

    static SHAPES = [
        { name: 'circle',   clip: 'circle(46% at 50% 50%)' },
        { name: 'diamond',  clip: 'polygon(50% 4%, 96% 50%, 50% 96%, 4% 50%)' },
        { name: 'hexagon',  clip: 'polygon(25% 5%, 75% 5%, 98% 50%, 75% 95%, 25% 95%, 2% 50%)' },
        { name: 'cross',    clip: 'polygon(30% 0%, 70% 0%, 70% 30%, 100% 30%, 100% 70%, 70% 70%, 70% 100%, 30% 100%, 30% 70%, 0% 70%, 0% 30%, 30% 30%)' },
        { name: 'star',     clip: 'polygon(50% 3%, 63% 35%, 97% 39%, 72% 62%, 79% 97%, 50% 79%, 21% 97%, 28% 62%, 3% 39%, 37% 35%)' },
        { name: 'shield',   clip: 'polygon(10% 0%, 90% 0%, 100% 30%, 80% 90%, 50% 100%, 20% 90%, 0% 30%)' },
        { name: 'oval',     clip: 'ellipse(46% 38% at 50% 50%)' },
        { name: 'arch',     clip: 'polygon(5% 100%, 5% 40%, 20% 10%, 50% 0%, 80% 10%, 95% 40%, 95% 100%)' },
        { name: 'triangle', clip: 'polygon(50% 6%, 96% 94%, 4% 94%)' },
        { name: 'petal',    clip: 'polygon(50% 0%, 85% 15%, 100% 50%, 85% 85%, 50% 100%, 15% 85%, 0% 50%, 15% 15%)' },
    ];

    _getShapeForIndex(index) {
        return LensPuzzle.SHAPES[index % LensPuzzle.SHAPES.length];
    }

    /* --- Board: solid dark, no grid, just a dark canvas --- */

    _buildBoard() {
        this.board.innerHTML = '';
        this.boardSize = this._getBoardSize();
        this.tileSize = Math.floor(this.boardSize / this.gridSize);

        // Override grid display — use a plain dark box
        this.board.style.display = 'block';
        this.board.style.width = this.boardSize + 'px';
        this.board.style.height = this.boardSize + 'px';
        this.board.style.position = 'relative';
        this.board.style.background = '#0a0612';
        this.board.style.borderRadius = '8px';
        this.board.style.overflow = 'hidden';
        this.board.style.gap = '0';
        this.board.style.padding = '0';
    }

    /* --- Piece definitions with shapes --- */

    _buildPieceDefs() {
        this.pieceDefs = [];
        for (let i = 0; i < this.gridSize * this.gridSize; i++) {
            const row = Math.floor(i / this.gridSize);
            const col = i % this.gridSize;
            const shape = this._getShapeForIndex(i);
            this.pieceDefs.push({ index: i, row, col, shape });
        }
    }

    /* --- Tray: shuffled pieces with irregular shapes --- */

    _buildTrayPieces() {
        this.tray.innerHTML = '';
        const shuffled = [...this.pieceDefs];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        const pieceSize = Math.min(this.tileSize, 65);

        shuffled.forEach(def => {
            const piece = document.createElement('div');
            piece.className = 'hole-piece';
            piece.style.width = pieceSize + 'px';
            piece.style.height = pieceSize + 'px';
            piece.style.backgroundImage = `url('${this.imageUrl}')`;
            piece.style.backgroundSize = `${pieceSize * this.gridSize}px ${pieceSize * this.gridSize}px`;
            piece.style.backgroundPosition = `-${def.col * pieceSize}px -${def.row * pieceSize}px`;
            piece.style.clipPath = def.shape.clip;
            piece.style.webkitClipPath = def.shape.clip;
            piece.dataset.index = def.index;

            piece.addEventListener('touchstart', (e) => this._onDragStart(e), { passive: false });
            piece.addEventListener('mousedown', (e) => this._onDragStart(e));

            this.pieces[def.index] = piece;
            this.tray.appendChild(piece);
        });
    }

    /* --- Drag & Drop --- */

    _bindGlobalEvents() {
        document.addEventListener('touchmove', this._boundDragMove, { passive: false });
        document.addEventListener('touchend', this._boundDragEnd);
        document.addEventListener('mousemove', this._boundDragMove);
        document.addEventListener('mouseup', this._boundDragEnd);
    }

    _onDragStart(e) {
        if (this.solved) return;
        const piece = e.target.closest('.hole-piece');
        if (!piece || piece.classList.contains('placed')) return;
        e.preventDefault();

        const touch = e.touches ? e.touches[0] : e;
        const index = parseInt(piece.dataset.index);
        const def = this.pieceDefs[index];

        // Floating clone at board tile size with shape
        const clone = document.createElement('div');
        clone.className = 'hole-piece-dragging';
        clone.style.position = 'fixed';
        clone.style.width = this.tileSize + 'px';
        clone.style.height = this.tileSize + 'px';
        clone.style.zIndex = '1000';
        clone.style.pointerEvents = 'none';
        clone.style.backgroundImage = `url('${this.imageUrl}')`;
        clone.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;
        clone.style.backgroundPosition = `-${def.col * this.tileSize}px -${def.row * this.tileSize}px`;
        clone.style.clipPath = def.shape.clip;
        clone.style.webkitClipPath = def.shape.clip;
        clone.style.filter = 'drop-shadow(0 6px 15px rgba(212,168,67,0.4))';

        document.body.appendChild(clone);
        clone.style.left = (touch.clientX - this.tileSize / 2) + 'px';
        clone.style.top = (touch.clientY - this.tileSize / 2) + 'px';

        piece.style.opacity = '0.25';

        this.dragState = { piece, clone, index, def };
        this.boardRect = this.board.getBoundingClientRect();
    }

    _onDragMove(e) {
        if (!this.dragState) return;
        e.preventDefault();
        const touch = e.touches ? e.touches[0] : e;
        const clone = this.dragState.clone;
        clone.style.left = (touch.clientX - this.tileSize / 2) + 'px';
        clone.style.top = (touch.clientY - this.tileSize / 2) + 'px';
    }

    _onDragEnd(e) {
        if (!this.dragState) return;
        const touch = e.changedTouches ? e.changedTouches[0] : e;
        const { piece, clone, index, def } = this.dragState;

        clone.remove();

        // Check if dropped near the correct position
        if (this.boardRect && !this.placed.has(index)) {
            const dropX = touch.clientX - this.boardRect.left;
            const dropY = touch.clientY - this.boardRect.top;
            const targetX = def.col * this.tileSize + this.tileSize / 2;
            const targetY = def.row * this.tileSize + this.tileSize / 2;
            const dist = Math.sqrt((dropX - targetX) ** 2 + (dropY - targetY) ** 2);

            // Snap tolerance: within 40% of tile size
            if (dist < this.tileSize * 0.4) {
                this._revealPiece(def);
                piece.classList.add('placed');
                this.placed.add(index);
                this.onMove(true);
                this._checkWin();
                this.dragState = null;
                return;
            }
        }

        // Wrong — return to tray
        piece.style.opacity = '1';
        this.onMove(false);
        this.dragState = null;
    }

    /* --- Reveal: place the shaped image fragment on the board --- */

    _revealPiece(def) {
        const el = document.createElement('div');
        el.className = 'hole-board-piece';
        el.style.position = 'absolute';
        el.style.left = (def.col * this.tileSize) + 'px';
        el.style.top = (def.row * this.tileSize) + 'px';
        el.style.width = this.tileSize + 'px';
        el.style.height = this.tileSize + 'px';
        el.style.backgroundImage = `url('${this.imageUrl}')`;
        el.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;
        el.style.backgroundPosition = `-${def.col * this.tileSize}px -${def.row * this.tileSize}px`;
        el.style.clipPath = def.shape.clip;
        el.style.webkitClipPath = def.shape.clip;
        el.style.animation = 'holeReveal 0.5s ease forwards';
        this.board.appendChild(el);
    }

    /* --- Helpers --- */

    _getBoardSize() {
        const container = this.board.parentElement;
        const maxWidth = container.clientWidth - 32;
        const maxHeight = container.clientHeight - 220;
        return Math.min(maxWidth, maxHeight, 450);
    }

    _checkWin() {
        if (this.placed.size === this.gridSize * this.gridSize) {
            this.solved = true;
            // Remove clip-paths to show full clean image
            setTimeout(() => {
                this.board.querySelectorAll('.hole-board-piece').forEach(el => {
                    el.style.clipPath = 'none';
                    el.style.webkitClipPath = 'none';
                    el.style.transition = 'clip-path 0.6s ease';
                });
            }, 300);
            setTimeout(() => this.onWin(), 800);
        }
    }

    destroy() {
        document.removeEventListener('touchmove', this._boundDragMove);
        document.removeEventListener('touchend', this._boundDragEnd);
        document.removeEventListener('mousemove', this._boundDragMove);
        document.removeEventListener('mouseup', this._boundDragEnd);
        // Reset board styles back to grid for other puzzle types
        this.board.style.display = '';
        this.board.style.background = '';
        this.board.style.overflow = '';
        this.board.style.gap = '';
        this.board.innerHTML = '';
        this.tray.innerHTML = '';
        this.tray.classList.remove('active');
        this.pieces = [];
        this.pieceDefs = [];
        this.placed.clear();
        this.dragState = null;
    }
}
