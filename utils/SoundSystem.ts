
class SoundSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  
  private volume: number = 0.8;
  private isMuted: boolean = false;
  private isMusicOn: boolean = false; // User preference
  private isPlayingMusic: boolean = false; // Internal state
  private nextNoteTime: number = 0;
  private timerID: number | null = null;
  private currentNoteIndex: number = 0;

  // Simple C Major Pentatonic Melody (C4, D4, E4, G4, A4, C5)
  // A happy, bubble-like arpeggio pattern
  private melody = [
    261.63, 329.63, 392.00, 523.25, // C E G C (Up)
    392.00, 329.63, // G E (Down)
    261.63, 329.63, 392.00, // C E G
    440.00, 392.00, 329.63, // A G E
    293.66, // D
    0, 0 // Rest
  ];

  constructor() {
    // Lazy initialization to handle browser autoplay policies
    this.init();
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        
        // Master Gain (Volume)
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        
        // Music Gain (Mixes into Master)
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.15; // Quiet background mix
        this.musicGain.connect(this.masterGain);

        this.updateVolume();
      }
    }
  }

  // Call this on first user interaction to unlock AudioContext
  public resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
    // Start music if it was supposed to be on but context was blocked
    if (this.isMusicOn && !this.isPlayingMusic) {
        this.startMusic();
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    this.updateVolume();
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    this.updateVolume();
  }

  public setMusicEnabled(enabled: boolean) {
      this.isMusicOn = enabled;
      if (enabled) {
          this.startMusic();
      } else {
          this.stopMusic();
      }
  }

  public getVolume() { return this.volume; }
  public getMute() { return this.isMuted; }
  public getMusicEnabled() { return this.isMusicOn; }

  private updateVolume() {
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      const targetVol = this.isMuted ? 0 : this.volume;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(targetVol, now);
    }
  }

  // --- MUSIC SEQUENCER ---

  public startMusic() {
      if (this.isPlayingMusic || !this.ctx) return;
      this.isPlayingMusic = true;
      this.nextNoteTime = this.ctx.currentTime + 0.1;
      this.currentNoteIndex = 0;
      this.scheduler();
  }

  public stopMusic() {
      this.isPlayingMusic = false;
      if (this.timerID !== null) {
          window.clearTimeout(this.timerID);
          this.timerID = null;
      }
  }

  private scheduler() {
      if (!this.isPlayingMusic || !this.ctx) return;

      // While there are notes that will need to play before the next interval, 
      // schedule them and advance the pointer.
      while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
          this.scheduleNote(this.currentNoteIndex, this.nextNoteTime);
          this.nextNoteTime += 0.25; // Tempo: 0.25s per note (approx 240 BPM 8th notes)
          this.currentNoteIndex++;
          if (this.currentNoteIndex >= this.melody.length) {
              this.currentNoteIndex = 0;
          }
      }
      
      this.timerID = window.setTimeout(() => this.scheduler(), 25);
  }

  private scheduleNote(index: number, time: number) {
      if (!this.ctx || !this.musicGain) return;
      
      const freq = this.melody[index];
      if (freq <= 0) return; // Rest

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine'; // Soft sine wave
      osc.frequency.setValueAtTime(freq, time);

      // Envelope for a "Marimba" or "Bubble" feel
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.2, time + 0.02); // Attack
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2); // Decay

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(time);
      osc.stop(time + 0.25);
  }

  // --- SFX SYNTHESIZER ---

  private playTone(freq: number, type: OscillatorType, duration: number, startTime: number = 0) {
    if (!this.ctx || !this.masterGain) this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime + startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(this.ctx.currentTime + startTime);
    osc.stop(this.ctx.currentTime + startTime + duration);
  }

  public playPop(type: 'normal' | 'point' | 'decoy') {
    if (!this.ctx) return;

    if (type === 'normal') {
      this.playTone(600, 'sine', 0.1);
    } else if (type === 'point') {
      this.playTone(1200, 'sine', 0.1);
      this.playTone(1800, 'sine', 0.2, 0.05);
    } else if (type === 'decoy') {
      this.playTone(150, 'sawtooth', 0.3);
    }
  }

  public playFreeze() {
    if (!this.ctx) return;
    this.playTone(2000, 'triangle', 0.5);
    this.playTone(3000, 'sine', 0.8, 0.1);
  }

  public playBomb() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.5);
    
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  public playLevelUp() {
    if (!this.ctx) return;
    this.playTone(440, 'triangle', 0.2, 0);
    this.playTone(554, 'triangle', 0.2, 0.1);
    this.playTone(659, 'triangle', 0.2, 0.2);
    this.playTone(880, 'triangle', 0.4, 0.3);
  }

  public playGameOver() {
    if (!this.ctx) return;
    this.playTone(300, 'sawtooth', 0.3, 0);
    this.playTone(250, 'sawtooth', 0.3, 0.2);
    this.playTone(200, 'sawtooth', 0.6, 0.4);
  }

  public playUiClick() {
    this.playTone(800, 'sine', 0.05);
  }
}

export const audioManager = new SoundSystem();
