class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private musicActive = false;
  private stepIndex = 0;

  // Soft Malaysian / Nusantara Pelog-inspired relaxing progression (Dmaj7 - Bm7 - Gmaj7 - A6)
  private readonly chords: number[][] = [
    [146.83, 220.0, 277.18, 369.99], // Dmaj7
    [123.47, 185.0, 220.0, 293.66],  // Bm7
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [164.81, 220.0, 277.18, 329.63], // A6/Em9 warm turnaround
  ];

  // Gentle upper chime melody (pentatonic D major: D4, E4, F#4, A4, B4, D5, E5, F#5)
  private readonly melody = [
    440.0, 0, 587.33, 493.88, 440.0, 0, 369.99, 329.63,
    293.66, 0, 369.99, 440.0, 493.88, 0, 440.0, 369.99,
    587.33, 0, 659.25, 587.33, 493.88, 0, 440.0, 369.99,
    329.63, 369.99, 440.0, 0, 369.99, 0, 293.66, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.musicFilter = this.ctx.createBiquadFilter();
        this.musicFilter.type = 'lowpass';
        this.musicFilter.frequency.value = 1150; // warm soft lo-fi roll-off
        this.musicFilter.Q.value = 0.5;
        this.musicFilter.connect(this.masterGain);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m) {
      this.stopAmbient();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicPlaying(): boolean {
    return this.musicActive;
  }

  public toggleAmbient(): boolean {
    if (this.musicActive) {
      this.stopAmbient();
      return false;
    } else {
      this.startAmbient();
      return true;
    }
  }

  public startAmbient() {
    if (this.muted || this.musicActive) return;
    this.musicActive = true;
    const playStep = () => {
      if (!this.musicActive || this.muted) return;
      const ctx = this.ensureContext();
      if (ctx && this.musicFilter) {
        const now = ctx.currentTime;

        // Every 8 steps, swell a warm soft electric-piano/pad chord
        if (this.stepIndex % 8 === 0) {
          const chordIdx = Math.floor(this.stepIndex / 8) % this.chords.length;
          const chord = this.chords[chordIdx];
          chord.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.016, now + 0.65);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);
            osc.connect(gain);
            gain.connect(this.musicFilter!);
            osc.start(now);
            osc.stop(now + 4.9);
          });
        }

        // Gentle soft melody bell note
        const note = this.melody[this.stepIndex % this.melody.length];
        if (note > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(note, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.022, now + 0.09);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
          osc.connect(gain);
          gain.connect(this.musicFilter);
          osc.start(now);
          osc.stop(now + 1.9);
        }

        this.stepIndex++;
      }
      this.musicTimer = window.setTimeout(playStep, 680);
    };
    playStep();
  }

  public stopAmbient() {
    this.musicActive = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    vol = 0.07,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playStep(surface: 'grass' | 'road' | 'wood' = 'road') {
    const base = surface === 'grass' ? 140 : surface === 'wood' ? 180 : 210;
    this.playTone(base + Math.random() * 25, 0.055, 'triangle', 0.022, base * 0.7);
  }

  public playDoor() {
    this.playTone(330, 0.12, 'triangle', 0.06, 440);
    setTimeout(() => this.playTone(523.25, 0.16, 'sine', 0.055), 70);
  }

  public playCoin() {
    this.playTone(880, 0.09, 'sine', 0.065);
    setTimeout(() => this.playTone(1318.5, 0.18, 'sine', 0.065), 65);
  }

  public playTalk() {
    this.playTone(420 + Math.random() * 90, 0.06, 'triangle', 0.025);
  }

  public playChime() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.25, 'sine', 0.055), idx * 75);
    });
  }

  public playSplash() {
    this.playTone(280, 0.18, 'sine', 0.065, 130);
    setTimeout(() => this.playTone(460, 0.14, 'triangle', 0.045, 680), 60);
  }

  public playGong(pitch = 196) {
    this.playTone(pitch, 0.85, 'triangle', 0.08, pitch * 0.98);
    this.playTone(pitch * 2, 0.65, 'sine', 0.035);
  }

  public playTrainWhistle() {
    this.playTone(392, 0.35, 'triangle', 0.05);
    setTimeout(() => this.playTone(493.88, 0.45, 'triangle', 0.05), 120);
  }

  public playMeow() {
    this.playTone(620, 0.14, 'triangle', 0.05, 780);
    setTimeout(() => this.playTone(760, 0.18, 'triangle', 0.045, 520), 110);
  }

  public playHorn() {
    this.playTone(349.23, 0.09, 'triangle', 0.045);
    setTimeout(() => this.playTone(440.0, 0.14, 'triangle', 0.045), 95);
  }

  public playThunder() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Soft filtered noise rumble + low sub swell
    const bufferSize = Math.floor(ctx.sampleRate * 1.4);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + 1.35);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.38);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 1.4);
  }
}

export const soundEngine = new SoundEngine();
