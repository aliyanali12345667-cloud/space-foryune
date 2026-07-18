/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private masterVolume: number = 0.25;
  private enabled: boolean = true;

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();
      } catch (e) {
        console.warn('Web Audio API not supported in this browser:', e);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (enabled) {
      this.init();
    }
  }

  public setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  private createGain(duration: number, startVolume: number = 1.0, endVolume: number = 0.001): GainNode | null {
    if (!this.ctx) return null;
    const gainNode = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gainNode.gain.setValueAtTime(startVolume * this.masterVolume, now);
    gainNode.gain.exponentialRampToValueAtTime(endVolume * this.masterVolume, now + duration);
    return gainNode;
  }

  public playClick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.createGain(0.15, 0.4);
    if (!gain) return;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1000, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  public playBoosterToggle(active: boolean) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const duration = 0.35;
    const osc = this.ctx.createOscillator();
    const gain = this.createGain(duration, 0.3);
    if (!gain) return;

    osc.type = 'sine';
    const now = this.ctx.currentTime;
    if (active) {
      osc.frequency.setValueAtTime(250, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + duration);
    } else {
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + duration);
    }

    // Add a slight frequency modulation for "lightning/power" effect
    const fm = this.ctx.createOscillator();
    const fmGain = this.ctx.createGain();
    fm.type = 'sawtooth';
    fm.frequency.value = 45;
    fmGain.gain.value = 120;

    fm.connect(fmGain);
    fmGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    fm.start();
    osc.start();
    fm.stop(now + duration);
    osc.stop(now + duration);
  }

  public startSpinningSound(): { stop: () => void } {
    if (!this.enabled) return { stop: () => {} };
    this.init();
    if (!this.ctx) return { stop: () => {} };

    const ctx = this.ctx;
    let isActive = true;
    let timerId: any = null;

    const stepDuration = 0.115; // ~130 BPM sixteenth notes for perfectly energetic tribal tempo
    const lookahead = 0.040; // 40ms scheduling window
    const scheduleAheadTime = 0.080; // Schedule 80ms into the future
    let nextNoteTime = ctx.currentTime;
    let currentStep = 0;

    // 1. Continuous spinning reel wind whoosh to simulate rotation
    const whooshBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const whooshData = whooshBuffer.getChannelData(0);
    for (let i = 0; i < whooshBuffer.length; i++) {
      whooshData[i] = Math.random() * 2 - 1;
    }
    const whooshNode = ctx.createBufferSource();
    whooshNode.buffer = whooshBuffer;
    whooshNode.loop = true;

    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.frequency.setValueAtTime(320, ctx.currentTime);
    whooshFilter.Q.setValueAtTime(1.1, ctx.currentTime);

    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.045 * this.masterVolume, ctx.currentTime);

    const sweepLfo = ctx.createOscillator();
    sweepLfo.type = 'sine';
    sweepLfo.frequency.value = 3.6; // Reel rotation frequency
    const sweepLfoGain = ctx.createGain();
    sweepLfoGain.gain.value = 160;

    sweepLfo.connect(sweepLfoGain);
    sweepLfoGain.connect(whooshFilter.frequency);

    whooshNode.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(ctx.destination);

    whooshNode.start(ctx.currentTime);
    sweepLfo.start(ctx.currentTime);

    const playSynthLowDrum = (time: number, baseFreq: number, volMultiplier: number) => {
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, time);
        // Fast pitch sweep downwards for a signature punchy hollow tom / clay bongo sound
        osc.frequency.exponentialRampToValueAtTime(50, time + 0.10);
        
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(volMultiplier * this.masterVolume * 0.95, time + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(time);
        osc.stop(time + 0.12);
      } catch (e) {}
    };

    const playSynthWoodblock = (time: number, freq: number, volMultiplier: number) => {
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.82, time + 0.035);
        
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, time);
        filter.Q.setValueAtTime(18, time); // Highly resonant peak for authentic wood block "tok"
        
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(volMultiplier * this.masterVolume * 0.85, time + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(time);
        osc.stop(time + 0.045);
      } catch (e) {}
    };

    const playSynthShaker = (time: number, volMultiplier: number) => {
      if (!ctx) return;
      try {
        const bufferSize = ctx.sampleRate * 0.04; // Very short crisp shaker strike
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7000, time);
        filter.Q.setValueAtTime(1.8, time);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(volMultiplier * this.masterVolume * 0.65, time + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.038);
        
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        source.start(time);
        source.stop(time + 0.042);
      } catch (e) {}
    };

    const scheduleBeat = (step: number, time: number) => {
      // 8-step procedural tribal bongo + woodblock + shaker sequence matching video sound track
      const hasLowDrum = [0, 3, 6].includes(step);
      const lowDrumVol = step === 0 ? 0.40 : (step === 6 ? 0.30 : 0.20);
      const lowDrumFreq = step === 0 ? 135 : 115;

      const hasWoodblock = [1, 4, 7].includes(step);
      const woodblockVol = step === 4 ? 0.26 : 0.16;
      const woodblockFreq = step === 4 ? 1050 : (step === 1 ? 860 : 1250);

      const hasShaker = [0, 2, 5, 7].includes(step);
      const shakerVol = 0.09;

      if (hasLowDrum) {
        playSynthLowDrum(time, lowDrumFreq, lowDrumVol);
      }
      if (hasWoodblock) {
        playSynthWoodblock(time, woodblockFreq, woodblockVol);
      }
      if (hasShaker) {
        playSynthShaker(time, shakerVol);
      }
    };

    const scheduler = () => {
      if (!isActive) return;
      while (nextNoteTime < ctx.currentTime + scheduleAheadTime) {
        scheduleBeat(currentStep, nextNoteTime);
        nextNoteTime += stepDuration;
        currentStep = (currentStep + 1) % 8;
      }
      timerId = setTimeout(scheduler, lookahead * 1000);
    };

    // Begin looping instantly
    scheduler();

    return {
      stop: () => {
        isActive = false;
        if (timerId) {
          clearTimeout(timerId);
        }
        // Smoothly fade out the continuous spinning whoosh effect
        try {
          const fadeTime = ctx.currentTime;
          whooshGain.gain.setValueAtTime(whooshGain.gain.value, fadeTime);
          whooshGain.gain.exponentialRampToValueAtTime(0.001, fadeTime + 0.15);
          setTimeout(() => {
            try {
              whooshNode.stop();
              sweepLfo.stop();
            } catch (e) {}
          }, 180);
        } catch (e) {}
      }
    };
  }

  public playReelStop(reelIndex: number) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Heavy stone/wooden slot lock thud
    const thudOsc = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thudOsc.type = 'triangle';
    const baseFreq = 120 - reelIndex * 15;
    thudOsc.frequency.setValueAtTime(baseFreq, now);
    thudOsc.frequency.exponentialRampToValueAtTime(30, now + 0.15);

    thudGain.gain.setValueAtTime(0.35 * this.masterVolume, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    thudOsc.connect(thudGain);
    thudGain.connect(this.ctx.destination);
    thudOsc.start(now);
    thudOsc.stop(now + 0.18);

    // 2. High-pitched crystal/gemstone mechanical clack/ping
    const pingOsc = this.ctx.createOscillator();
    const pingGain = this.ctx.createGain();
    pingOsc.type = 'sine';
    const pingFreq = 1800 + reelIndex * 220; // Ascending high chime frequency for each reel
    pingOsc.frequency.setValueAtTime(pingFreq, now);

    pingGain.gain.setValueAtTime(0, now);
    pingGain.gain.linearRampToValueAtTime(0.24 * this.masterVolume, now + 0.003);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    pingOsc.connect(pingGain);
    pingGain.connect(this.ctx.destination);
    pingOsc.start(now);
    pingOsc.stop(now + 0.14);

    // 3. Short sand friction blast
    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let j = 0; j < bufferSize; j++) {
      data[j] = Math.random() * 2 - 1;
    }
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(3.0, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.08 * this.masterVolume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    noiseNode.connect(noiseGain);
    noiseGain.connect(filter);
    filter.connect(this.ctx.destination);

    noiseNode.start(now);
    noiseNode.stop(now + 0.08);
  }

  public playWinLine() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Energetic pentatonic scale of glowing gemstones! C6, D6, E6, G6, A6, C7
    const notes = [1046.50, 1174.66, 1318.51, 1567.98, 1760.00, 2093.00];
    
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      
      gain.gain.setValueAtTime(0, now + idx * 0.07);
      gain.gain.linearRampToValueAtTime(0.22 * this.masterVolume, now + idx * 0.07 + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.28);
      
      // Add a sub-harmony to make it sound richer like real slot hardware!
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(freq / 2, now + idx * 0.07);
      
      subGain.gain.setValueAtTime(0, now + idx * 0.07);
      subGain.gain.linearRampToValueAtTime(0.08 * this.masterVolume, now + idx * 0.07 + 0.005);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      subOsc.connect(subGain);
      subGain.connect(this.ctx.destination);
      
      osc.start(now + idx * 0.07);
      subOsc.start(now + idx * 0.07);
      
      osc.stop(now + idx * 0.07 + 0.32);
      subOsc.stop(now + idx * 0.07 + 0.32);
    });
  }

  public playBigWin() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Triumphant melody in C Major
    const notes = [
      261.63, 329.63, 392.00, 523.25, 
      329.63, 392.00, 523.25, 659.25,
      392.00, 523.25, 659.25, 783.99,
      1046.50, 1318.51, 1567.98, 2093.00
    ];

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;

      const triggerTime = now + idx * 0.08;
      gain.gain.setValueAtTime(0, triggerTime);
      gain.gain.linearRampToValueAtTime(0.12 * this.masterVolume, triggerTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, triggerTime + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(triggerTime);
      osc.stop(triggerTime + 0.55);
    });

    // Synthesize coin drops (short metallic tinks using high-pass filtered white noise)
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(8000, now);
    filter.Q.setValueAtTime(8, now);
    filter.connect(this.ctx.destination);

    for (let i = 0; i < 25; i++) {
      const coinTime = now + 0.2 + Math.random() * 2.0;
      const bufferSize = this.ctx.sampleRate * 0.06;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = Math.random() * 2 - 1;
      }

      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      const coinGain = this.ctx.createGain();
      coinGain.gain.setValueAtTime(0.12 * this.masterVolume, coinTime);
      coinGain.gain.exponentialRampToValueAtTime(0.001, coinTime + 0.05);

      noiseNode.connect(coinGain);
      coinGain.connect(filter);
      
      noiseNode.start(coinTime);
      noiseNode.stop(coinTime + 0.06);
    }
  }
}

export const sounds = new SoundEffectsManager();
