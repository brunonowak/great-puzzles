/* ============================================
   Great Puzzles from the Past — Image Hole Puzzle
   Inspired by Pandora's Box "Image Hole" mechanic.
   
   The full image is hidden behind a dark overlay.
   Shaped pieces (showing fragments of the image)
   appear in a tray. Drag each piece over the board;
   when it's near its correct position, it snaps in
   and reveals that section of the image.
   ============================================ */

class LensPuzzle {
    constructor(board, tray, imageUrl, gridSize, onMove, onWin) {
        this.board = board;
        this.tray = tray;
        this.imageUrl = imageUrl;
        this.gridSize = gridSize;
        this.onMove = onMove;
        this.onWin = onWin;
        this.slots = [];
        this.pieces = [];
        this.placed = new Set();
        this.solved = false;
        this.dragState = null;
        this.boardRect = null;
        this.tileSize = 0;
        this.boardSize = 0;

        this._boundDragMove = this._onDragMove.bind(this);
        this._boundDragEnd = this._onDragEnd.bind(this);
    }

    async init() {
        this.tray.classList.add('active');
        this._buildBoard();
        this._buildPieces();
        this._bindGlobalEvents();
    }

    /* --- Board: dark grid with hidden image underneath --- */

    _buildBoard() {
        this.board.innerHTML = '';
        this.boardSize = this._getBoardSize();
        this.tileSize = Math.floor((this.boardSize - (this.gridSize + 1) * 2) / this.gridSize);

        this.board.style.width = this.boardSize + 'px';
        this.board.style.height = this.boardSize + 'px';
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.gridTemplateRows = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.position = 'relative';

        for (let i = 0; i < this.gridSize * this.gridSize; i++) {
            const slot = document.createElement('div');
            slot.className = 'board-slot hole-slot';
            slot.style.width = this.tileSize + 'px';
            slot.style.height = this.tileSize + 'px';
            slot.dataset.index = i;
            this.slots[i] = slot;
            this.board.appendChild(slot);
        }
    }

    /* --- Pieces: image fragments in a tray --- */

    _buildPieces() {
        this.tray.innerHTML = '';
        const total = this.gridSize * this.gridSize;
        const indices = Array.from({ length: total }, (_, i) => i);

        // Shuffle
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        const pieceDisplaySize = Math.min(this.tileSize, 65);

        indices.forEach(index => {
            const row = Math.floor(index / this.gridSize);
            const col = index % this.gridSize;

            const piece = document.createElement('div');
            piece.className = 'jigsaw-piece hole-piece';
            piece.style.width = pieceDisplaySize + 'px';
            piece.style.height = pieceDisplaySize + 'px';
            piece.style.backgroundImage = `url('${this.imageUrl}')`;
            piece.style.backgroundSize = `${pieceDisplaySize * this.gridSize}px ${pieceDisplaySize * this.gridSize}px`;
            piece.style.backgroundPosition = `-${col * pieceDisplaySize}px -${row * pieceDisplaySize}px`;
            piece.style.borderRadius = '6px';
            piece.dataset.index = index;

            // Touch
            piece.addEventListener('touchstart', (e) => this._onDragStart(e), { passive: false });
            // Mouse
            piece.addEventListener('mousedown', (e) => this._onDragStart(e));

            this.pieces[index] = piece;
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

        // Create floating clone at board tile size
        const clone = document.createElement('div');
        clone.className = 'hole-piece-dragging';
        clone.style.position = 'fixed';
        clone.style.width = this.tileSize + 'px';
        clone.style.height = this.tileSize + 'px';
        clone.style.borderRadius = '4px';
        clone.style.border = '2px solid rgba(212, 168, 67, 0.6)';
        clone.style.boxShadow = '0 8px 25px rgba(0,0,0,0.5)';
        clone.style.zIndex = '1000';
        clone.style.pointerEvents = 'none';
        clone.style.transition = 'none';

        const index = parseInt(piece.dataset.index);
        const row = Math.floor(index / this.gridSize);
        const col = index % this.gridSize;
        clone.style.backgroundImage = `url('${this.imageUrl}')`;
        clone.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;
        clone.style.backgroundPosition = `-${col * this.tileSize}px -${row * this.tileSize}px`;

        document.body.appendChild(clone);

        clone.style.left = (touch.clientX - this.tileSize / 2) + 'px';
        clone.style.top = (touch.clientY - this.tileSize / 2) + 'px';

        piece.style.opacity = '0.3';

        this.dragState = { piece, clone, index };
        this.boardRect = this.board.getBoundingClientRect();
        this._clearHighlights();
    }

    _onDragMove(e) {
        if (!this.dragState) return;
        e.preventDefault();
        const touch = e.touches ? e.touches[0] : e;
        const clone = this.dragState.clone;
        clone.style.left = (touch.clientX - this.tileSize / 2) + 'px';
        clone.style.top = (touch.clientY - this.tileSize / 2) + 'px';

        this._clearHighlights();
        const slotIdx = this._getSlotUnder(touch.clientX, touch.clientY);
        if (slotIdx !== null && !this.placed.has(slotIdx)) {
            this.slots[slotIdx].classList.add('highlight');
        }
    }

    _onDragEnd(e) {
        if (!this.dragState) return;
        const touch = e.changedTouches ? e.changedTouches[0] : e;
        const { piece, clone, index } = this.dragState;

        clone.remove();
        this._clearHighlights();

        const slotIdx = this._getSlotUnder(touch.clientX, touch.clientY);

        if (slotIdx === index && !this.placed.has(index)) {
            // Correct slot! Reveal this section
            this._revealSlot(index);
            piece.classList.add('placed');
            this.placed.add(index);
            this.onMove(true); // true = snap
            this._checkWin();
        } else {
            // Wrong slot — return to tray
            piece.style.opacity = '1';
            this.onMove(false);
        }

        this.dragState = null;
    }

    /* --- Reveal a correctly placed piece --- */

    _revealSlot(index) {
        const slot = this.slots[index];
        const row = Math.floor(index / this.gridSize);
        const col = index % this.gridSize;

        slot.style.backgroundImage = `url('${this.imageUrl}')`;
        slot.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;
        slot.style.backgroundPosition = `-${col * this.tileSize}px -${row * this.tileSize}px`;
        slot.classList.add('filled');
        slot.classList.add('hole-revealed');
    }

    /* --- Helpers --- */

    _getSlotUnder(x, y) {
        if (!this.boardRect) return null;
        const relX = x - this.boardRect.left - 2;
        const relY = y - this.boardRect.top - 2;
        if (relX < 0 || relY < 0) return null;

        const col = Math.floor(relX / (this.tileSize + 2));
        const row = Math.floor(relY / (this.tileSize + 2));
        if (col < 0 || row < 0 || col >= this.gridSize || row >= this.gridSize) return null;

        return row * this.gridSize + col;
    }

    _clearHighlights() {
        this.slots.forEach(s => s.classList.remove('highlight'));
    }

    _getBoardSize() {
        const container = this.board.parentElement;
        const maxWidth = container.clientWidth - 32;
        const maxHeight = container.clientHeight - 220;
        return Math.min(maxWidth, maxHeight, 450);
    }

    _checkWin() {
        if (this.placed.size === this.gridSize * this.gridSize) {
            this.solved = true;
            setTimeout(() => this.onWin(), 500);
        }
    }

    destroy() {
        document.removeEventListener('touchmove', this._boundDragMove);
        document.removeEventListener('touchend', this._boundDragEnd);
        document.removeEventListener('mousemove', this._boundDragMove);
        document.removeEventListener('mouseup', this._boundDragEnd);
        this.board.innerHTML = '';
        this.tray.innerHTML = '';
        this.tray.classList.remove('active');
        this.pieces = [];
        this.slots = [];
        this.placed.clear();
        this.dragState = null;
    }
}
