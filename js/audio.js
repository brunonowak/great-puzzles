/* ============================================
   Great Puzzles from the Past — Audio Engine
   Synthesized sound effects + location music
   Uses Web Audio API (no external files needed)
   ============================================ */

class AudioEngine {
    constructor() {
        this.ctx = null;
        this.musicGain = null;
        this.sfxGain = null;
        this.muted = false;
        this.musicMuted = false;
        this.currentMusicLoop = null;
        this._ok = false;

        // Volume levels (0-1)
        this.musicVolume = 0.25;
        this.sfxVolume = 0.50;

        // Music source: 'default' or 'spotify'
        this.musicSource = 'default';

        this._loadSettings();
    }

    _loadSettings() {
        try {
            const s = JSON.parse(localStorage.getItem('gpftp-audio') || '{}');
            if (s.musicVolume !== undefined) this.musicVolume = s.musicVolume;
            if (s.sfxVolume !== undefined) this.sfxVolume = s.sfxVolume;
            if (s.musicSource) this.musicSource = s.musicSource;
            if (s.muted !== undefined) this.muted = s.muted;
            this.musicMuted = this.muted;
        } catch (e) {}
    }

    _saveSettings() {
        try {
            localStorage.setItem('gpftp-audio', JSON.stringify({
                musicVolume: this.musicVolume,
                sfxVolume: this.sfxVolume,
                musicSource: this.musicSource,
                muted: this.muted
            }));
        } catch (e) {}
    }

    init() {
        if (this._ok) return true;
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return false;
            this.ctx = new AC();
            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = this.sfxVolume;
            this.sfxGain.connect(this.ctx.destination);
            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.value = this.musicVolume;
            this.musicGain.connect(this.ctx.destination);
            this._ok = true;
            return true;
        } catch (e) { return false; }
    }

    resume() {
        if (!this.init()) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    _tone(freq, start, dur, type, vol, dest) {
        if (!this._ok || this.muted) return;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        const atk = Math.min(0.015, dur * 0.1);
        const rel = Math.min(dur * 0.3, 0.15);
        env.gain.setValueAtTime(0.001, start);
        env.gain.linearRampToValueAtTime(vol || 0.12, start + atk);
        env.gain.setValueAtTime(vol || 0.12, start + dur - rel);
        env.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(env);
        env.connect(dest || this.sfxGain);
        osc.start(start);
        osc.stop(start + dur + 0.01);
    }

    /* --- Sound Effects (Apple-style subtle) --- */

    tapClick() {
        this.resume();
        if (!this._ok) return;
        const t = this.ctx.currentTime;
        this._tone(880, t, 0.055, 'sine', 0.10);
        this._tone(1320, t + 0.012, 0.035, 'sine', 0.05);
    }

    slideClick() {
        this.resume();
        if (!this._ok) return;
        const t = this.ctx.currentTime;
        this._tone(440, t, 0.045, 'triangle', 0.08);
        this._tone(560, t + 0.02, 0.055, 'triangle', 0.05);
    }

    snapPlace() {
        this.resume();
        if (!this._ok) return;
        const t = this.ctx.currentTime;
        this._tone(660, t, 0.07, 'sine', 0.15);
        this._tone(990, t + 0.035, 0.10, 'sine', 0.09);
    }

    victory() {
        this.resume();
        if (!this._ok) return;
        const t = this.ctx.currentTime;
        [523.25, 659.26, 783.99, 1046.50].forEach((f, i) => {
            this._tone(f, t + i * 0.14, 0.45, 'sine', 0.16);
            this._tone(f * 1.002, t + i * 0.14, 0.42, 'sine', 0.05);
        });
    }

    buttonTap() {
        this.resume();
        if (!this._ok) return;
        this._tone(700, this.ctx.currentTime, 0.035, 'sine', 0.06);
    }

    unlockChime() {
        this.resume();
        if (!this._ok) return;
        const t = this.ctx.currentTime;
        [392, 493.88, 587.33, 783.99, 1046.50].forEach((f, i) => {
            this._tone(f, t + i * 0.11, 0.45, 'sine', 0.10);
        });
    }

    /* --- Volume Controls --- */

    setMusicVolume(vol) {
        this.musicVolume = vol;
        if (this._ok && this.musicGain) this.musicGain.gain.value = vol;
        // Update any playing HTML5 Audio
        if (this.currentMusicLoop && this.currentMusicLoop.audio) {
            this.currentMusicLoop.audio.volume = vol;
        }
        this._saveSettings();
    }

    setSfxVolume(vol) {
        this.sfxVolume = vol;
        if (this._ok && this.sfxGain) this.sfxGain.gain.value = vol;
        this._saveSettings();
    }

    setMusicSource(source) {
        this.musicSource = source;
        this.stopMusic();
        this._saveSettings();
    }

    /* --- Background Music --- */

    playMusic(locationId) {
        if (this.musicMuted || this.muted) return;
        this.resume();
        this.stopMusic();

        if (this.musicSource === 'spotify') {
            this._playSpotify(locationId);
        } else {
            this._playDefaultMusic(locationId);
        }
    }

    _playDefaultMusic(locationId) {
        if (!this._ok) return;
        const file = LOCATION_MUSIC_FILES[locationId];
        if (!file) return;

        const audio = new Audio(`assets/music/${file}`);
        audio.loop = true;
        audio.volume = this.musicVolume;
        audio.play().catch(() => {});
        this.currentMusicLoop = { audio };
    }

    _playSpotify(locationId) {
        const tracks = SPOTIFY_TRACKS[locationId];
        if (!tracks || tracks.length === 0) return;

        // Pick a random track from the list
        const trackId = tracks[Math.floor(Math.random() * tracks.length)];

        const container = document.getElementById('spotify-container');
        container.innerHTML = '';
        container.style.display = 'block';

        // Create a target div for the embed
        const embedDiv = document.createElement('div');
        embedDiv.id = 'spotify-embed-target';
        container.appendChild(embedDiv);

        const createEmbed = (IFrameAPI) => {
            const options = {
                uri: `spotify:track:${trackId}`,
                width: '100%',
                height: 80,
                theme: 0
            };
            IFrameAPI.createController(embedDiv, options, (controller) => {
                this._spotifyController = controller;
                // Auto-play once the embed is ready
                controller.addListener('ready', () => {
                    controller.play();
                });
            });
        };

        // Use the Spotify IFrame API if loaded, otherwise wait for it
        if (window.SpotifyIframeApi) {
            createEmbed(window.SpotifyIframeApi);
        } else {
            // Store callback for when API loads
            const prev = window.onSpotifyIframeApiReady;
            window.onSpotifyIframeApiReady = (IFrameAPI) => {
                window.SpotifyIframeApi = IFrameAPI;
                if (prev) prev(IFrameAPI);
                createEmbed(IFrameAPI);
            };
        }

        this.currentMusicLoop = { spotify: true };
    }

    stopMusic() {
        if (this.currentMusicLoop) {
            if (this.currentMusicLoop.audio) {
                this.currentMusicLoop.audio.pause();
                this.currentMusicLoop.audio.currentTime = 0;
                this.currentMusicLoop.audio.src = '';
            }
            if (this.currentMusicLoop.spotify) {
                if (this._spotifyController) {
                    this._spotifyController.destroy();
                    this._spotifyController = null;
                }
                const container = document.getElementById('spotify-container');
                container.innerHTML = '';
                container.style.display = 'none';
            }
            if (this.currentMusicLoop.tid) {
                clearTimeout(this.currentMusicLoop.tid);
            }
            this.currentMusicLoop = null;
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        this.musicMuted = this.muted;
        if (this.muted) this.stopMusic();
        this._saveSettings();
        return !this.muted;
    }
}

/* --- Music File Mapping ---
   Built-in tracks by Kevin MacLeod (incompetech.com)
   Licensed under Creative Commons: By Attribution 4.0
   https://creativecommons.org/licenses/by/4.0/
*/
const LOCATION_MUSIC_FILES = {
    paris: 'paris.mp3',
    rome: 'rome.mp3',
    barcelona: 'barcelona.mp3',
    prague: 'prague.mp3',
    amsterdam: 'amsterdam.mp3',
    vienna: 'vienna.mp3',
    santorini: 'santorini.mp3',
    london: 'london.mp3',
    athens: 'athens.mp3',
    aurora: 'aurora.mp3'
};

/* --- Spotify Track Mapping ---
   Curated iconic songs from each country/city.
   Uses Spotify Embed — logged-in users hear full tracks,
   others hear 30-second previews.
*/
const SPOTIFY_TRACKS = {
    paris: [
        '3lAun9V0YdTlCSIEXPvfsY',  // "La Vie en Rose" — Édith Piaf
        '3dkIE8P7hvl3tHl9KSb6dA',  // "Non, je ne regrette rien" — Édith Piaf
        '5u5aVJKjSMJr4zesMPz7bL',  // "Clair de Lune" — Debussy
    ],
    rome: [
        '1TbuDl6GklIG7zy5fSiNni',  // "Nessun Dorma" — Pavarotti
        '6T720JbJdg8lB5kqfvh5mk',  // "Con te partirò" — Bocelli
    ],
    barcelona: [
        '0bV0jAPUTN9xdVcW0nFos2',  // "Entre dos aguas" — Paco de Lucía
        '5siwoDxCGDYnmfWV5SlUpE',  // "Bamboleo" — Gipsy Kings
    ],
    prague: [
        '2BeMDVSaFkvVoNc6N6DMjb',  // "Vltava (The Moldau)" — Smetana
    ],
    amsterdam: [
        '2pOEMd3HxlY6Y1N0cagK2S',  // "Tulips from Amsterdam" — Max Bygraves
    ],
    vienna: [
        '2SbZdVdmn2VaM5UvBnXdmH',  // "The Blue Danube" — Strauss II
        '1yY6vwjyZQGUpRRyBHipOi',  // "Eine kleine Nachtmusik" — Mozart
    ],
    santorini: [
        '28X8JTmVhlfpkXKXHTtJKK',  // "Zorba's Dance" — Theodorakis
    ],
    london: [
        '4lL52PXb4Xk4wJm7k9XGSi',  // "Greensleeves" — John Williams
        '5o3y6rVETpDdF8A585iT37',  // "Pomp and Circumstance" — Elgar
    ],
    athens: [
        '28X8JTmVhlfpkXKXHTtJKK',  // "Zorba's Dance" — Theodorakis
    ],
    aurora: [
        '0Nc0h5igFqtbGWizardhtCQ',  // "Hoppípolla" — Sigur Rós
        '0FwgEEK8AdHRCsZQniGbld',  // "Morning Mood" — Grieg
    ]
};
