export class SoundManager {
  constructor() {
    this.isMuted = false;
    this.sounds = new Map();
    this.audioCtx = null;

    this.soundNames = [
      'jump',
      'double_jump',
      'coin',
      'heart',
      'hurt',
      'dead',
      'win',
    ];

    this.#preloadAll();
  }

  #preloadAll() {
    for (const name of this.soundNames) {
      const url = `./assets/sounds/${name}.wav`;
      const audio = new Audio();
      audio.src = url;
      audio.preload = 'auto';

      const entry = { template: audio, loaded: false };

      audio.addEventListener('canplaythrough', () => {
        entry.loaded = true;
      }, { once: true });

      audio.addEventListener('error', () => {
        entry.loaded = false; // Файла пока нет — будем использовать встроенный синтезатор
      }, { once: true });

      this.sounds.set(name, entry);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  play(name) {
    if (this.isMuted) return;

    const entry = this.sounds.get(name);
    if (entry && entry.loaded) {
      // Клонируем узел, чтобы звуки не обрывали друг друга при быстром повторе
      const instance = entry.template.cloneNode();
      instance.volume = 0.6;
      instance.play().catch(() => {});
      return;
    }

    // Запасной встроенный ретро-синтезатор (работает, пока .wav файл не добавлен в папку)
    this.#playSynthFallback(name);
  }

  #playSynthFallback(name) {
    try {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioContext();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      gain.gain.setValueAtTime(0.12, now);

      switch (name) {
        case 'jump':
          osc.type = 'square';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(480, now + 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          osc.start(now);
          osc.stop(now + 0.13);
          break;
        case 'double_jump':
          osc.type = 'square';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
          break;
        case 'coin':
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1180, now + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.start(now);
          osc.stop(now + 0.18);
          break;
        case 'heart':
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.setValueAtTime(660, now + 0.07);
          osc.frequency.setValueAtTime(880, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.25);
          break;
        case 'hurt':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(260, now);
          osc.frequency.linearRampToValueAtTime(110, now + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
          break;
        case 'dead':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(65, now + 0.35);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
          osc.start(now);
          osc.stop(now + 0.36);
          break;
        case 'win':
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523, now);
          osc.frequency.setValueAtTime(659, now + 0.1);
          osc.frequency.setValueAtTime(784, now + 0.2);
          osc.frequency.setValueAtTime(1046, now + 0.3);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          osc.start(now);
          osc.stop(now + 0.45);
          break;
      }
    } catch {
      // Игнорируем, если браузер заблокировал звук до первого клика
    }
  }
}
