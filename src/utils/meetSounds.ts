export type MeetSoundName =
  | 'join'
  | 'leave'
  | 'micOn'
  | 'micOff'
  | 'handRaise'
  | 'chat'
  | 'reaction'
  | 'present'
  | 'poll';

class MeetSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.65;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedEnabled = window.localStorage.getItem('kls_sounds_enabled');
        const savedVol = window.localStorage.getItem('kls_sounds_volume');
        if (savedEnabled !== null) this.enabled = savedEnabled === 'true';
        if (savedVol !== null) {
          const parsed = Number(savedVol);
          if (!Number.isNaN(parsed)) this.volume = Math.max(0, Math.min(1, parsed));
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem('kls_sounds_enabled', String(next));
    } catch {
      // ignore
    }
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    try {
      window.localStorage.setItem('kls_sounds_volume', String(this.volume));
    } catch {
      // ignore
    }
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = 'sine',
    endFreq?: number,
  ): void {
    if (!this.enabled || this.volume <= 0.01) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, now);

    const targetGain = Math.max(0.0001, peakGain * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(name: MeetSoundName): void {
    switch (name) {
      case 'join':
        // Warm Meet ascending chime (G4 -> B4 -> D5)
        this.playTone(392.0, 0, 0.16, 0.18, 'sine');
        this.playTone(493.88, 0.075, 0.18, 0.14, 'triangle');
        this.playTone(587.33, 0.14, 0.28, 0.2, 'sine');
        break;
      case 'leave':
        // Gentle Meet descending chime (D5 -> A4)
        this.playTone(587.33, 0, 0.17, 0.18, 'sine');
        this.playTone(440.0, 0.1, 0.28, 0.17, 'sine');
        break;
      case 'micOn':
        // Crisp upward mic-on click chime
        this.playTone(523.25, 0, 0.075, 0.14, 'sine', 698.46);
        break;
      case 'micOff':
        // Crisp downward mic-off chime
        this.playTone(659.25, 0, 0.08, 0.14, 'sine', 440.0);
        break;
      case 'handRaise':
        // Meet hand-raise two-tone marimba bell
        this.playTone(440.0, 0, 0.14, 0.16, 'sine');
        this.playTone(659.25, 0.09, 0.24, 0.18, 'sine');
        break;
      case 'chat':
        // Subtle Meet chat bubble pop
        this.playTone(783.99, 0, 0.09, 0.11, 'sine');
        this.playTone(1046.5, 0.04, 0.1, 0.07, 'sine');
        break;
      case 'reaction':
        // Light airy reaction sparkle
        this.playTone(659.25, 0, 0.08, 0.09, 'sine', 987.77);
        break;
      case 'present':
        // Screen share / presentation chime
        this.playTone(523.25, 0, 0.12, 0.15, 'sine');
        this.playTone(659.25, 0.07, 0.14, 0.14, 'sine');
        this.playTone(783.99, 0.14, 0.22, 0.16, 'sine');
        break;
      case 'poll':
        // Classroom poll notification chime
        this.playTone(587.33, 0, 0.12, 0.14, 'triangle');
        this.playTone(880.0, 0.09, 0.22, 0.15, 'sine');
        break;
    }
  }
}

export const meetSounds = new MeetSoundEngine();
