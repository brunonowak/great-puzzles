/* ============================================
   Great Puzzles from the Past — Main Game Controller
   State management, navigation, and game loop
   ============================================ */

class PuzzleGame {
    constructor() {
        this.state = this._loadState();
        this.currentScreen = 'menu';
        this.currentLocation = null;
        this.currentPuzzleIndex = -1;
        this.currentPuzzle = null; // active puzzle engine instance
        this.timer = null;
        this.timerSeconds = 0;
        this.moves = 0;
        this.currentImage = null;
        this.audio = new AudioEngine();
        this._init();
    }

    /* --- State Management --- */

    _defaultState() {
        return {
            completed: {},          // { "paris-rotation": { stars: 3, time: 45, moves: 12 } }
            unlockedLocations: ['paris']
        };
    }

    _loadState() {
        try {
            const saved = localStorage.getItem('gpftp-save');
            if (saved) {
                const state = JSON.parse(saved);
                // Ensure paris is always unlocked
                if (!state.unlockedLocations.includes('paris')) {
                    state.unlockedLocations.push('paris');
                }
                return state;
            }
        } catch (e) {
            console.warn('Failed to load save:', e);
        }
        return this._defaultState();
    }

    _saveState() {
        try {
            localStorage.setItem('gpftp-save', JSON.stringify(this.state));
        } catch (e) {
            console.warn('Failed to save:', e);
        }
    }

    _resetState() {
        this.state = this._defaultState();
        this._saveState();
    }

    /* --- Initialization --- */

    _init() {
        this._bindEvents();
        this._updateMenu();
        this._showScreen('menu');

        // Set initial mute button state
        document.getElementById('btn-toggle-audio').textContent = this.audio.muted ? '🔇' : '🔊';

        // Resume audio on first user interaction (iOS Safari requirement)
        const resumeAudio = () => this.audio.resume();
        document.addEventListener('click', resumeAudio, { once: true });
        document.addEventListener('touchstart', resumeAudio, { once: true });
    }

    _bindEvents() {
        // Menu
        const btnContinue = document.getElementById('btn-continue');
        const btnNew = document.getElementById('btn-new-game');
        const btnHelp = document.getElementById('btn-how-to-play');

        btnContinue.addEventListener('click', () => this._showScreen('map'));
        btnNew.addEventListener('click', () => {
            this._resetState();
            this._showScreen('map');
        });
        btnHelp.addEventListener('click', () => this._showScreen('help'));

        // Back buttons
        document.getElementById('btn-map-back').addEventListener('click', () => this._showScreen('menu'));
        document.getElementById('btn-location-back').addEventListener('click', () => this._showScreen('map'));
        document.getElementById('btn-puzzle-back').addEventListener('click', () => this._exitPuzzle());
        document.getElementById('btn-help-back').addEventListener('click', () => this._showScreen('menu'));

        // Audio toggle
        document.getElementById('btn-toggle-audio').addEventListener('click', () => this._toggleAudio());

        // Settings
        document.getElementById('btn-settings').addEventListener('click', () => {
            this.audio.buttonTap();
            this._openSettings();
        });
        document.getElementById('btn-settings-close').addEventListener('click', () => this._closeSettings());
        document.getElementById('settings-overlay').addEventListener('click', () => this._closeSettings());

        // Volume sliders
        document.getElementById('slider-music').addEventListener('input', (e) => {
            const vol = parseInt(e.target.value) / 100;
            this.audio.setMusicVolume(vol);
            document.getElementById('val-music').textContent = e.target.value + '%';
        });
        document.getElementById('slider-sfx').addEventListener('input', (e) => {
            const vol = parseInt(e.target.value) / 100;
            this.audio.setSfxVolume(vol);
            document.getElementById('val-sfx').textContent = e.target.value + '%';
        });

        // Music source toggle
        document.getElementById('src-default').addEventListener('click', () => this._setMusicSource('default'));
        document.getElementById('src-spotify').addEventListener('click', () => this._setMusicSource('spotify'));

        // Victory
        document.getElementById('btn-next-puzzle').addEventListener('click', () => this._nextPuzzle());
        document.getElementById('btn-back-to-map').addEventListener('click', () => {
            this._stopPuzzle();
            this._showScreen('map');
        });

        // Peek (hint)
        const btnHint = document.getElementById('btn-hint');
        const peekOverlay = document.getElementById('peek-overlay');

        btnHint.addEventListener('touchstart', (e) => { e.preventDefault(); this._showPeek(); });
        btnHint.addEventListener('mousedown', () => this._showPeek());
        peekOverlay.addEventListener('touchend', (e) => { e.preventDefault(); this._hidePeek(); });
        peekOverlay.addEventListener('mouseup', () => this._hidePeek());
        peekOverlay.addEventListener('click', () => this._hidePeek());

        // Home page SFX — add subtle tap sounds to all navigation buttons
        document.querySelectorAll('.btn, .btn-back').forEach(btn => {
            if (!btn.id || !['btn-toggle-audio', 'btn-settings'].includes(btn.id)) {
                btn.addEventListener('click', () => this.audio.buttonTap());
            }
        });

        // Handle window resize for puzzle
        window.addEventListener('resize', () => {
            if (this.currentScreen === 'puzzle' && this.currentPuzzle) {
                // Re-render the puzzle at the new size
                this._stopPuzzle();
                this._startCurrentPuzzle();
            }
        });
    }

    /* --- Screen Navigation --- */

    _showScreen(name) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const screen = document.getElementById(`${name}-screen`);
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = name;
        }

        // Screen-specific setup
        if (name === 'map') this._renderMap();
        if (name === 'location') this._renderLocation();
        if (name === 'menu') this._updateMenu();
    }

    _updateMenu() {
        const btnContinue = document.getElementById('btn-continue');
        const hasProgress = Object.keys(this.state.completed).length > 0;
        btnContinue.style.display = hasProgress ? 'inline-flex' : 'none';
    }

    /* --- Map Screen --- */

    _renderMap() {
        const grid = document.getElementById('locations-grid');
        grid.innerHTML = '';

        LOCATIONS.forEach((loc, idx) => {
            const isUnlocked = this.state.unlockedLocations.includes(loc.id);
            const progress = this._getLocationProgress(loc.id);
            const totalStars = this._getLocationStars(loc.id);

            const card = document.createElement('div');
            card.className = `location-card ${isUnlocked ? 'unlocked' : 'locked'} ${progress === 3 ? 'completed' : ''} fade-in`;
            card.style.animationDelay = `${idx * 0.05}s`;

            card.innerHTML = `
                <div class="location-image" style="background-image: url('${loc.images[0]}')">
                    ${!isUnlocked ? '<div class="lock-overlay">🔒</div>' : ''}
                </div>
                <div class="location-info">
                    <h3>${loc.emoji} ${loc.name}</h3>
                    <div class="location-progress">${progress}/${loc.puzzles.length} puzzles</div>
                    ${totalStars > 0 ? `<div class="location-stars">${'⭐'.repeat(totalStars)}</div>` : ''}
                </div>
            `;

            if (isUnlocked) {
                card.addEventListener('click', () => {
                    this.audio.buttonTap();
                    this.currentLocation = loc;
                    this._showScreen('location');
                });
            }

            grid.appendChild(card);
        });
    }

    _getLocationProgress(locationId) {
        const loc = LOCATIONS.find(l => l.id === locationId);
        if (!loc) return 0;
        return loc.puzzles.filter(p => this.state.completed[`${locationId}-${p.type}`]).length;
    }

    _getLocationStars(locationId) {
        const loc = LOCATIONS.find(l => l.id === locationId);
        if (!loc) return 0;
        return loc.puzzles.reduce((sum, p) => {
            const result = this.state.completed[`${locationId}-${p.type}`];
            return sum + (result ? result.stars : 0);
        }, 0);
    }

    /* --- Location Screen --- */

    _renderLocation() {
        if (!this.currentLocation) return;

        const loc = this.currentLocation;
        document.getElementById('location-title').textContent = `${loc.emoji} ${loc.name}`;

        // Hero image
        const hero = document.getElementById('location-hero');
        hero.style.backgroundImage = `url('${loc.images[0]}')`;

        // Puzzle cards
        const list = document.getElementById('puzzles-list');
        list.innerHTML = '';

        loc.puzzles.forEach((puzzle, idx) => {
            const key = `${loc.id}-${puzzle.type}`;
            const result = this.state.completed[key];

            const card = document.createElement('div');
            card.className = `puzzle-card ${result ? 'completed' : ''} fade-in`;
            card.style.animationDelay = `${idx * 0.1}s`;

            const starsHtml = result
                ? '⭐'.repeat(result.stars) + '☆'.repeat(3 - result.stars)
                : '☆☆☆';

            card.innerHTML = `
                <div class="puzzle-card-icon">${puzzle.icon}</div>
                <div class="puzzle-card-info">
                    <h3>${puzzle.label} Puzzle</h3>
                    <p>${PUZZLE_DESCRIPTIONS[puzzle.type]} · ${puzzle.gridSize}×${puzzle.gridSize}</p>
                </div>
                <div class="puzzle-card-stars">${starsHtml}</div>
            `;

            card.addEventListener('click', () => {
                this.audio.buttonTap();
                this.currentPuzzleIndex = idx;
                this._startPuzzle(loc, idx);
            });

            list.appendChild(card);
        });
    }

    /* --- Puzzle Engine --- */

    _startPuzzle(location, puzzleIndex) {
        this.moves = 0;
        this.timerSeconds = 0;
        this._updatePuzzleUI();
        this._showScreen('puzzle');

        // Pick a random image from this location's pool
        this.currentImage = location.images[Math.floor(Math.random() * location.images.length)];

        // Set peek image
        document.getElementById('peek-image').src = this.currentImage;

        // Start location-specific background music
        this.audio.playMusic(location.id);

        // Wait for screen transition, then init puzzle
        setTimeout(() => this._startCurrentPuzzle(), 100);
    }

    _startCurrentPuzzle() {
        const loc = this.currentLocation;
        const puzzleData = loc.puzzles[this.currentPuzzleIndex];
        const board = document.getElementById('puzzle-board');
        const tray = document.getElementById('puzzle-tray');

        const onMove = (isSnap) => {
            this.moves++;
            // Play type-appropriate sound effect
            if (puzzleData.type === 'jigsaw' && isSnap) {
                this.audio.snapPlace();
            } else if (puzzleData.type === 'slider') {
                this.audio.slideClick();
            } else {
                this.audio.tapClick();
            }
            this._updatePuzzleUI();
        };

        const onWin = () => {
            this._stopTimer();
            this.audio.stopMusic();
            this.audio.victory();
            this._handleWin(loc, puzzleData);
        };

        // Create puzzle engine based on type
        switch (puzzleData.type) {
            case 'rotation':
                this.currentPuzzle = new RotationPuzzle(board, this.currentImage, puzzleData.gridSize, onMove, onWin);
                break;
            case 'slider':
                this.currentPuzzle = new SliderPuzzle(board, this.currentImage, puzzleData.gridSize, onMove, onWin);
                break;
            case 'jigsaw':
                this.currentPuzzle = new JigsawPuzzle(board, tray, this.currentImage, puzzleData.gridSize, onMove, onWin);
                break;
            case 'lens':
                this.currentPuzzle = new LensPuzzle(board, tray, this.currentImage, puzzleData.gridSize, onMove, onWin);
                break;
        }

        if (this.currentPuzzle) {
            this.currentPuzzle.init();
            this._startTimer();
        }
    }

    _stopPuzzle() {
        this._stopTimer();
        this.audio.stopMusic();
        if (this.currentPuzzle) {
            this.currentPuzzle.destroy();
            this.currentPuzzle = null;
        }
    }

    _exitPuzzle() {
        this._stopPuzzle();
        this._showScreen('location');
    }

    /* --- Timer --- */

    _startTimer() {
        this._stopTimer();
        this.timer = setInterval(() => {
            this.timerSeconds++;
            this._updateTimerDisplay();
        }, 1000);
    }

    _stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    _updateTimerDisplay() {
        const mins = Math.floor(this.timerSeconds / 60);
        const secs = this.timerSeconds % 60;
        document.getElementById('puzzle-timer').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    _updatePuzzleUI() {
        document.getElementById('puzzle-moves').textContent = `Moves: ${this.moves}`;
        this._updateTimerDisplay();
    }

    /* --- Peek / Hint --- */

    _showPeek() {
        document.getElementById('peek-overlay').classList.add('active');
    }

    _hidePeek() {
        document.getElementById('peek-overlay').classList.remove('active');
    }

    /* --- Audio --- */

    _toggleAudio() {
        const isOn = this.audio.toggleMute();
        document.getElementById('btn-toggle-audio').textContent = isOn ? '🔊' : '🔇';
    }

    /* --- Settings --- */

    _openSettings() {
        // Sync sliders with current values
        const musicPct = Math.round(this.audio.musicVolume * 100);
        const sfxPct = Math.round(this.audio.sfxVolume * 100);
        document.getElementById('slider-music').value = musicPct;
        document.getElementById('val-music').textContent = musicPct + '%';
        document.getElementById('slider-sfx').value = sfxPct;
        document.getElementById('val-sfx').textContent = sfxPct + '%';

        // Sync source buttons
        document.getElementById('src-default').classList.toggle('active', this.audio.musicSource === 'default');
        document.getElementById('src-spotify').classList.toggle('active', this.audio.musicSource === 'spotify');
        document.getElementById('spotify-note').style.display = this.audio.musicSource === 'spotify' ? 'block' : 'none';

        document.getElementById('settings-modal').classList.add('active');
    }

    _closeSettings() {
        document.getElementById('settings-modal').classList.remove('active');
    }

    _setMusicSource(source) {
        this.audio.setMusicSource(source);
        this.audio.buttonTap();
        document.getElementById('src-default').classList.toggle('active', source === 'default');
        document.getElementById('src-spotify').classList.toggle('active', source === 'spotify');
        document.getElementById('spotify-note').style.display = source === 'spotify' ? 'block' : 'none';
    }

    /* --- Victory --- */

    _handleWin(location, puzzleData) {
        const stars = this._calculateStars(this.timerSeconds, puzzleData.starTimes);

        // Save result
        const key = `${location.id}-${puzzleData.type}`;
        const existing = this.state.completed[key];
        if (!existing || stars > existing.stars) {
            this.state.completed[key] = {
                stars,
                time: this.timerSeconds,
                moves: this.moves
            };
        }

        // Check if location is fully completed → unlock next
        const progress = this._getLocationProgress(location.id);
        const loc2 = LOCATIONS.find(l => l.id === location.id);
        if (progress >= (loc2 ? loc2.puzzles.length : 4)) {
            this._unlockNextLocation(location.id);
        }

        this._saveState();

        // Show victory screen
        this._showVictory(this.currentImage, stars, this.moves, this.timerSeconds);
    }

    _calculateStars(time, starTimes) {
        if (time <= starTimes[0]) return 3;
        if (time <= starTimes[1]) return 2;
        return 1;
    }

    _unlockNextLocation(currentId) {
        const idx = LOCATIONS.findIndex(l => l.id === currentId);
        if (idx >= 0 && idx < LOCATIONS.length - 1) {
            const nextId = LOCATIONS[idx + 1].id;
            if (!this.state.unlockedLocations.includes(nextId)) {
                this.state.unlockedLocations.push(nextId);
                this.audio.unlockChime();
            }
        }
    }

    _showVictory(imageUrl, stars, moves, time) {
        document.getElementById('victory-image').src = imageUrl;
        document.getElementById('victory-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('victory-moves').textContent = moves;

        const mins = Math.floor(time / 60);
        const secs = time % 60;
        document.getElementById('victory-time').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

        this._showScreen('victory');
        this._spawnSparkles();
    }

    _spawnSparkles() {
        const container = document.getElementById('victory-sparkles');
        container.innerHTML = '';
        const emojis = ['✨', '⭐', '🌟', '💫', '🎉'];

        for (let i = 0; i < 15; i++) {
            const sparkle = document.createElement('span');
            sparkle.className = 'sparkle';
            sparkle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            sparkle.style.left = Math.random() * 100 + '%';
            sparkle.style.top = Math.random() * 100 + '%';
            sparkle.style.animationDelay = Math.random() * 1.5 + 's';
            sparkle.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
            container.appendChild(sparkle);
        }
    }

    _nextPuzzle() {
        this._stopPuzzle();

        if (!this.currentLocation) {
            this._showScreen('map');
            return;
        }

        // Find next incomplete puzzle in this location
        const loc = this.currentLocation;
        for (let i = 0; i < loc.puzzles.length; i++) {
            const idx = (this.currentPuzzleIndex + 1 + i) % loc.puzzles.length;
            const key = `${loc.id}-${loc.puzzles[idx].type}`;
            if (!this.state.completed[key]) {
                this.currentPuzzleIndex = idx;
                this._startPuzzle(loc, idx);
                return;
            }
        }

        // All puzzles in location complete → check if next location unlocked
        const locIdx = LOCATIONS.findIndex(l => l.id === loc.id);
        if (locIdx < LOCATIONS.length - 1) {
            const nextLoc = LOCATIONS[locIdx + 1];
            if (this.state.unlockedLocations.includes(nextLoc.id)) {
                this.currentLocation = nextLoc;
                this._showScreen('location');
                return;
            }
        }

        // Default: go back to map
        this._showScreen('map');
    }
}

// --- Start the game ---
document.addEventListener('DOMContentLoaded', () => {
    window.game = new PuzzleGame();
});
