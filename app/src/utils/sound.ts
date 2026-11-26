import type { SoothingTrackId } from '../types';

type MixerListener = () => void;

/**
 * Bộ máy âm thanh Web Audio API chạy 100% offline:
 * - 4 âm thanh ru bé chuẩn nhi khoa: Shhh (5S nhịp êm), Mưa rơi nhẹ, Nhịp tim bụng mẹ, Quạt êm
 * - Hẹn giờ tự nhỏ dần rồi tắt (fade-out) chuẩn an toàn thính lực AAP
 * - Nhịp gõ dẫn đường cho sơ cứu 3D & cảnh báo nhẹ
 */
class BabySoundEngine {
  private ctx: AudioContext | null = null;
  private activeTrack: SoothingTrackId | null = null;
  private masterGain: GainNode | null = null;
  private stopCurrentNodes: (() => void) | null = null;
  private volume = 0.55;

  // Hẹn giờ ngủ tự nhỏ dần
  private timerTotalSec = 0;
  private timerRemainingSec = 0;
  private timerIntervalId: number | null = null;
  private listeners = new Set<MixerListener>();

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  subscribe(fn: MixerListener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  getState() {
    return {
      activeTrack: this.activeTrack,
      volume: this.volume,
      timerTotalSec: this.timerTotalSec,
      timerRemainingSec: this.timerRemainingSec,
    };
  }

  isPlayingShhh(): boolean {
    return this.activeTrack === 'shhh';
  }

  isPlayingAny(): boolean {
    return this.activeTrack !== null;
  }

  setVolume(nextVol: number): void {
    this.volume = Math.min(1, Math.max(0.08, nextVol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
    this.emit();
  }

  setSleepTimerMinutes(minutes: number): void {
    this.clearTimer();
    if (minutes <= 0) {
      this.timerTotalSec = 0;
      this.timerRemainingSec = 0;
      this.emit();
      return;
    }
    this.timerTotalSec = minutes * 60;
    this.timerRemainingSec = minutes * 60;
    this.timerIntervalId = window.setInterval(() => {
      if (!this.activeTrack) return;
      this.timerRemainingSec = Math.max(0, this.timerRemainingSec - 1);
      // Tự nhỏ dần trong 15 giây cuối để bé không giật mình
      if (this.timerRemainingSec <= 15 && this.masterGain && this.ctx) {
        const ratio = Math.max(0.001, this.timerRemainingSec / 15);
        this.masterGain.gain.setTargetAtTime(this.volume * ratio, this.ctx.currentTime, 0.25);
      }
      if (this.timerRemainingSec === 0) {
        this.stopTrack();
      } else {
        this.emit();
      }
    }, 1000);
    this.emit();
  }

  private clearTimer(): void {
    if (this.timerIntervalId !== null) {
      window.clearInterval(this.timerIntervalId);
      this.timerIntervalId = null;
    }
  }

  toggleShhh(): boolean {
    if (this.activeTrack === 'shhh') {
      this.stopTrack();
      return false;
    }
    this.playTrack('shhh');
    return true;
  }

  toggleTrack(track: SoothingTrackId): void {
    if (this.activeTrack === track) {
      this.stopTrack();
    } else {
      this.playTrack(track);
    }
  }

  playTrack(track: SoothingTrackId): void {
    this.stopCurrentNodes?.();
    this.stopCurrentNodes = null;

    const ctx = this.ensureContext();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.05, this.volume), ctx.currentTime + 0.4);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (track === 'shhh') {
      this.stopCurrentNodes = this.startShhh(ctx, master);
    } else if (track === 'rain') {
      this.stopCurrentNodes = this.startRain(ctx, master);
    } else if (track === 'heartbeat') {
      this.stopCurrentNodes = this.startHeartbeat(ctx, master);
    } else {
      this.stopCurrentNodes = this.startFan(ctx, master);
    }

    this.activeTrack = track;
    this.emit();
  }

  stopTrack(): void {
    const cleanup = this.stopCurrentNodes;
    const master = this.masterGain;
    const ctx = this.ctx;
    this.stopCurrentNodes = null;
    this.masterGain = null;
    this.activeTrack = null;
    this.clearTimer();
    this.timerRemainingSec = 0;
    this.timerTotalSec = 0;

    if (master && ctx) {
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        cleanup?.();
        master.disconnect();
      }, 220);
    } else {
      cleanup?.();
    }
    this.emit();
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, color: 'pink' | 'brown'): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (color === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.025 * white) / 1.025;
        data[i] = lastOut * 2.8;
      }
    } else {
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.14) * 0.34;
      }
    }
    return buffer;
  }

  private startShhh(ctx: AudioContext, dest: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 3, 'pink');
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.72;

    // LFO nhẹ tạo nhịp "shhhh — shhhh" êm như mẹ ru (5S)
    const modGain = ctx.createGain();
    modGain.gain.value = 0.42;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.52;
    const lfoAmp = ctx.createGain();
    lfoAmp.gain.value = 0.14;
    lfo.connect(lfoAmp);
    lfoAmp.connect(modGain.gain);

    src.connect(filter);
    filter.connect(modGain);
    modGain.connect(dest);

    src.start();
    lfo.start();
    return () => {
      try { src.stop(); lfo.stop(); } catch { /* ignore */ }
      src.disconnect(); lfo.disconnect(); filter.disconnect(); modGain.disconnect();
    };
  }

  private startRain(ctx: AudioContext, dest: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4, 'pink');
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 260;

    const gain = ctx.createGain();
    gain.gain.value = 0.45;

    src.connect(hp);
    hp.connect(lp);
    lp.connect(gain);
    gain.connect(dest);
    src.start();

    return () => {
      try { src.stop(); } catch { /* ignore */ }
      src.disconnect(); hp.disconnect(); lp.disconnect(); gain.disconnect();
    };
  }

  private startFan(ctx: AudioContext, dest: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4, 'brown');
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;

    const gain = ctx.createGain();
    gain.gain.value = 0.65;

    src.connect(lp);
    lp.connect(gain);
    gain.connect(dest);
    src.start();

    return () => {
      try { src.stop(); } catch { /* ignore */ }
      src.disconnect(); lp.disconnect(); gain.disconnect();
    };
  }

  private startHeartbeat(ctx: AudioContext, dest: AudioNode): () => void {
    // Nền bụng mẹ trầm nhẹ + nhịp tim "thình - thịch" ~68 BPM
    const wombSrc = ctx.createBufferSource();
    wombSrc.buffer = this.createNoiseBuffer(ctx, 3, 'brown');
    wombSrc.loop = true;
    const wombLp = ctx.createBiquadFilter();
    wombLp.type = 'lowpass';
    wombLp.frequency.value = 210;
    const wombGain = ctx.createGain();
    wombGain.gain.value = 0.28;
    wombSrc.connect(wombLp);
    wombLp.connect(wombGain);
    wombGain.connect(dest);
    wombSrc.start();

    const triggerPulse = (offsetSec: number, freq: number, peak: number) => {
      const now = ctx.currentTime + offsetSec;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(peak, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.18);
    };

    const beatOnce = () => {
      triggerPulse(0, 72, 0.45);
      triggerPulse(0.24, 58, 0.3);
    };
    beatOnce();
    const id = window.setInterval(beatOnce, 880);

    return () => {
      window.clearInterval(id);
      try { wombSrc.stop(); } catch { /* ignore */ }
      wombSrc.disconnect(); wombLp.disconnect(); wombGain.disconnect();
    };
  }

  /** Tiếng gõ nhịp nhẹ nhàng cho mô hình 3D & thẻ sơ cứu */
  playSoftBeat(accent = false): void {
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = accent ? 680 : 520;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.16 : 0.1, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  }
}

export const soundEngine = new BabySoundEngine();
