/* ============================================
   Great Puzzles from the Past — Jigsaw Puzzle Engine
   Drag pieces from tray onto the board
   ============================================ */

class JigsawPuzzle {
    constructor(board, tray, imageUrl, gridSize, onMove, onWin) {
        this.board = board;
        this.tray = tray;
        this.imageUrl = imageUrl;
        this.gridSize = gridSize;
        this.onMove = onMove;
        this.onWin = onWin;
        this.pieces = [];
        this.slots = [];
        this.placed = new Set();
        this.solved = false;
        this.dragState = null;
        this.boardRect = null;
        this.tileSize = 0;
    }

    async init() {
        this.tray.classList.add('active');
        this._createBoard();
        this._createPieces();
        this._bindDragEvents();
    }

    _createBoard() {
        this.board.innerHTML = '';
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.board.style.gridTemplateRows = `repeat(${this.gridSize}, 1fr)`;

        const boardSize = this._getBoardSize();
        this.board.style.width = boardSize + 'px';
        this.board.style.height = boardSize + 'px';

        this.tileSize = Math.floor((boardSize - (this.gridSize + 1) * 2) / this.gridSize);

        // Create empty slots on the board
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const index = row * this.gridSize + col;
                const slot = document.createElement('div');
                slot.className = 'board-slot';
                slot.style.width = this.tileSize + 'px';
                slot.style.height = this.tileSize + 'px';
                slot.dataset.index = index;
                this.slots[index] = slot;
                this.board.appendChild(slot);
            }
        }
    }

    _createPieces() {
        this.tray.innerHTML = '';
        const total = this.gridSize * this.gridSize;
        const indices = Array.from({ length: total }, (_, i) => i);

        // Shuffle pieces in the tray
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        const pieceSize = Math.min(this.tileSize, 60);

        indices.forEach(index => {
            const row = Math.floor(index / this.gridSize);
            const col = index % this.gridSize;

            const piece = document.createElement('div');
            piece.className = 'jigsaw-piece';
            piece.style.width = pieceSize + 'px';
            piece.style.height = pieceSize + 'px';
            piece.style.backgroundImage = `url('${this.imageUrl}')`;
            piece.style.backgroundSize = `${pieceSize * this.gridSize}px ${pieceSize * this.gridSize}px`;
            piece.style.backgroundPosition = `-${col * pieceSize}px -${row * pieceSize}px`;
            piece.dataset.index = index;

            this.pieces[index] = piece;
            this.tray.appendChild(piece);
        });
    }

    _getBoardSize() {
        const container = this.board.parentElement;
        const maxWidth = container.clientWidth - 32;
        const maxHeight = container.clientHeight - 220; // leave room for tray
        return Math.min(maxWidth, maxHeight, 450);
    }

    _bindDragEvents() {
        // Touch events
        this.tray.addEventListener('touchstart', (e) => this._onDragStart(e), { passive: false });
        document.addEventListener('touchmove', (e) => this._onDragMove(e), { passive: false });
        document.addEventListener('touchend', (e) => this._onDragEnd(e));

        // Mouse events (for desktop testing)
        this.tray.addEventListener('mousedown', (e) => this._onDragStart(e));
        document.addEventListener('mousemove', (e) => this._onDragMove(e));
        document.addEventListener('mouseup', (e) => this._onDragEnd(e));
    }

    _onDragStart(e) {
        if (this.solved) return;

        const piece = e.target.closest('.jigsaw-piece');
        if (!piece || piece.classList.contains('placed')) return;

        e.preventDefault();

        const touch = e.touches ? e.touches[0] : e;
        const rect = piece.getBoundingClientRect();

        // Create a floating clone for dragging
        const clone = piece.cloneNode(true);
        clone.classList.add('dragging');
        clone.style.position = 'fixed';
        clone.style.width = this.tileSize + 'px';
        clone.style.height = this.tileSize + 'px';
        clone.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;

        const index = parseInt(piece.dataset.index);
        const row = Math.floor(index / this.gridSize);
        const col = index % this.gridSize;
        clone.style.backgroundPosition = `-${col * this.tileSize}px -${row * this.tileSize}px`;
        clone.style.zIndex = '1000';
        clone.style.pointerEvents = 'none';
        document.body.appendChild(clone);

        this.dragState = {
            piece,
            clone,
            index: parseInt(piece.dataset.index),
            offsetX: touch.clientX - rect.left,
            offsetY: touch.clientY - rect.top,
        };

        // Position clone
        clone.style.left = (touch.clientX - this.tileSize / 2) + 'px';
        clone.style.top = (touch.clientY - this.tileSize / 2) + 'px';

        piece.style.opacity = '0.3';

        // Update board rect
        this.boardRect = this.board.getBoundingClientRect();

        // Highlight potential slots
        this._clearHighlights();
    }

    _onDragMove(e) {
        if (!this.dragState) return;
        e.preventDefault();

        const touch = e.touches ? e.touches[0] : e;
        const clone = this.dragState.clone;

        clone.style.left = (touch.clientX - this.tileSize / 2) + 'px';
        clone.style.top = (touch.clientY - this.tileSize / 2) + 'px';

        // Highlight the slot under the cursor
        this._clearHighlights();
        const slotIndex = this._getSlotUnder(touch.clientX, touch.clientY);
        if (slotIndex !== null && !this.placed.has(slotIndex)) {
            this.slots[slotIndex].classList.add('highlight');
        }
    }

    _onDragEnd(e) {
        if (!this.dragState) return;

        const touch = e.changedTouches ? e.changedTouches[0] : e;
        const { piece, clone, index } = this.dragState;

        // Remove the clone
        clone.remove();
        this._clearHighlights();

        // Check if dropped on correct slot
        const slotIndex = this._getSlotUnder(touch.clientX, touch.clientY);

        if (slotIndex === index && !this.placed.has(index)) {
            // Correct placement!
            this._placePiece(index);
            this.onMove(true);
            this._checkWin();
        } else {
            // Wrong spot or no slot — return piece to tray
            piece.style.opacity = '1';
            this.onMove(false);
        }

        this.dragState = null;
    }

    _getSlotUnder(x, y) {
        if (!this.boardRect) return null;

        const relX = x - this.boardRect.left - 2; // account for padding/border
        const relY = y - this.boardRect.top - 2;

        if (relX < 0 || relY < 0) return null;

        const col = Math.floor(relX / (this.tileSize + 2));
        const row = Math.floor(relY / (this.tileSize + 2));

        if (col >= this.gridSize || row >= this.gridSize) return null;
        if (col < 0 || row < 0) return null;

        return row * this.gridSize + col;
    }

    _placePiece(index) {
        const slot = this.slots[index];
        const piece = this.pieces[index];

        const row = Math.floor(index / this.gridSize);
        const col = index % this.gridSize;

        // Fill the slot with the image
        slot.style.backgroundImage = `url('${this.imageUrl}')`;
        slot.style.backgroundSize = `${this.tileSize * this.gridSize}px ${this.tileSize * this.gridSize}px`;
        slot.style.backgroundPosition = `-${col * this.tileSize}px -${row * this.tileSize}px`;
        slot.classList.add('filled');

        // Hide piece from tray
        piece.classList.add('placed');

        this.placed.add(index);
    }

    _clearHighlights() {
        this.slots.forEach(s => s.classList.remove('highlight'));
    }

    _checkWin() {
        if (this.placed.size === this.gridSize * this.gridSize) {
            this.solved = true;
            setTimeout(() => this.onWin(), 400);
        }
    }

    destroy() {
        this.board.innerHTML = '';
        this.tray.innerHTML = '';
        this.tray.classList.remove('active');
        this.pieces = [];
        this.slots = [];
        this.placed.clear();
        this.dragState = null;

        // Remove event listeners by cloning (simple cleanup)
        document.removeEventListener('touchmove', this._onDragMove);
        document.removeEventListener('touchend', this._onDragEnd);
        document.removeEventListener('mousemove', this._onDragMove);
        document.removeEventListener('mouseup', this._onDragEnd);
    }
}
