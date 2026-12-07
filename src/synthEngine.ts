import { InstrumentDefinition } from '../data/instruments';
import { midiToFrequency } from '../utils/keyboardMap';

interface ActiveVoice {
  stop: (immediate?: boolean) => void;
  sustained: boolean;
}

function createDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 1024;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function createNoiseBuffer(ctx: AudioContext, durationSec = 2.5): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function createImpulseResponse(ctx: AudioContext, seconds = 1.6, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

export class StudioSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeVoices = new Map<number, ActiveVoice>();
  private sustainHeld = false;
  private volume = 0.78;
  private reverbAmount = 0.22;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.18;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.volume;

      const dryBus = ctx.createGain();
      dryBus.gain.value = 1;

      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponse(ctx, 1.5, 2.8);

      const reverbSend = ctx.createGain();
      reverbSend.gain.value = this.reverbAmount;

      dryBus.connect(compressor);
      reverbSend.connect(convolver);
      convolver.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.compressor = compressor;
      this.masterGain = masterGain;
      this.dryBus = dryBus;
      this.reverbSend = reverbSend;
      this.noiseBuffer = createNoiseBuffer(ctx, 3.0);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(val: number): void {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }
  }

  public setReverb(val: number): void {
    this.reverbAmount = Math.max(0, Math.min(0.8, val));
    if (this.reverbSend && this.ctx) {
      this.reverbSend.gain.setTargetAtTime(this.reverbAmount, this.ctx.currentTime, 0.02);
    }
  }

  public setSustain(enabled: boolean): void {
    this.sustainHeld = enabled;
    if (!enabled) {
      for (const [midi, voice] of this.activeVoices.entries()) {
        if (voice.sustained) {
          voice.stop(false);
          this.activeVoices.delete(midi);
        }
      }
    }
  }

  public panic(): void {
    for (const voice of this.activeVoices.values()) {
      voice.stop(true);
    }
    this.activeVoices.clear();
  }

  public playMetronomeClick(accent: boolean): void {
    try {
      const ctx = this.ensureContext();
      if (!this.dryBus) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
      gain.gain.setValueAtTime(accent ? 0.25 : 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(this.dryBus);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore audio errors in headless environments
    }
  }

  public noteOn(midi: number, instrument: InstrumentDefinition, velocity = 100): void {
    try {
      const ctx = this.ensureContext();
      if (!this.dryBus || !this.reverbSend || !this.noiseBuffer) return;

      // Retrigger existing voice cleanly
      const existing = this.activeVoices.get(midi);
      if (existing) {
        existing.stop(true);
        this.activeVoices.delete(midi);
      }

      const velNorm = Math.max(0.15, Math.min(1, velocity / 127));
      const freq = midiToFrequency(midi);
      const now = ctx.currentTime;

      let voice: ActiveVoice;
      if (instrument.archetype === 'drum_kit') {
        voice = this.triggerDrumKit(ctx, midi, instrument.tone?.drumStyle ?? 'standard', velNorm, now);
      } else if (instrument.archetype === 'drum_single') {
        voice = this.triggerSinglePercussion(ctx, freq, instrument.tone?.percType ?? 'tom', velNorm, now);
      } else if (instrument.archetype === 'sfx' || instrument.archetype === 'guitar_fx') {
        voice = this.triggerSfx(ctx, midi, freq, instrument.tone?.fxType ?? 'burst', velNorm, now);
      } else {
        voice = this.triggerMelodic(ctx, freq, instrument, velNorm, now);
      }

      this.activeVoices.set(midi, voice);
    } catch {
      // Headless or blocked audio context should never break UI state
    }
  }

  public noteOff(midi: number): void {
    const voice = this.activeVoices.get(midi);
    if (!voice) return;
    if (this.sustainHeld) {
      voice.sustained = true;
      return;
    }
    voice.stop(false);
    this.activeVoices.delete(midi);
  }

  private createVoiceOutput(ctx: AudioContext, wetScale = 1): {
    input: GainNode;
    cleanup: () => void;
  } {
    const input = ctx.createGain();
    const wet = ctx.createGain();
    wet.gain.value = wetScale;
    input.connect(this.dryBus!);
    input.connect(wet);
    wet.connect(this.reverbSend!);
    return {
      input,
      cleanup: () => {
        try {
          input.disconnect();
          wet.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      },
    };
  }

  private triggerMelodic(
    ctx: AudioContext,
    freq: number,
    inst: InstrumentDefinition,
    vel: number,
    now: number
  ): ActiveVoice {
    const tone = inst.tone ?? {};
    const brightness = tone.brightness ?? 1.0;
    const attack = tone.attack ?? 0.012;
    const decay = tone.decay ?? 0.9;
    const sustain = tone.sustain ?? 0.5;
    const release = tone.release ?? 0.25;
    const detune = tone.detune ?? 0;

    const { input: outGain, cleanup } = this.createVoiceOutput(ctx, 0.85);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const baseCutoff = Math.min(16000, Math.max(320, freq * (2.6 + vel * 3.5) * brightness));
    filter.frequency.setValueAtTime(baseCutoff, now);
    filter.Q.value = inst.archetype === 'bass_synth' || inst.archetype === 'synth_brass' ? 3.5 : 1.1;

    env.connect(filter);
    filter.connect(outGain);

    const nodesToStop: AudioScheduledSourceNode[] = [];
    const peakGain = 0.24 * vel;

    const addOsc = (type: OscillatorType, ratio: number, gainAmt: number, detuneCents = 0) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * ratio, now);
      if (detuneCents !== 0) osc.detune.setValueAtTime(detuneCents, now);
      g.gain.value = gainAmt;
      osc.connect(g);
      g.connect(env);
      osc.start(now);
      nodesToStop.push(osc);
      return osc;
    };

    // Vibrato LFO if defined
    let lfoOsc: OscillatorNode | null = null;
    const lfoTargetOscs: OscillatorNode[] = [];
    const addVibrato = (osc: OscillatorNode) => lfoTargetOscs.push(osc);

    switch (inst.archetype) {
      case 'piano': {
        addOsc('triangle', 1, 0.72);
        addOsc('sawtooth', 1, 0.28, detune || 3);
        addOsc('sine', 2, 0.24, -detune * 0.5);
        addOsc('sine', 3, 0.08);
        if (detune > 8) addOsc('triangle', 1, 0.35, -detune);
        filter.frequency.exponentialRampToValueAtTime(Math.max(250, freq * 1.6 * brightness), now + decay * 0.85);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.006);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'epiano': {
        // FM tine + warm body
        const carrier = addOsc('sine', 1, 0.78);
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        mod.frequency.setValueAtTime(freq * 7, now);
        modGain.gain.setValueAtTime(freq * 1.4 * vel * brightness, now);
        modGain.gain.exponentialRampToValueAtTime(1, now + 0.22);
        mod.connect(modGain);
        modGain.connect(carrier.frequency);
        mod.start(now);
        nodesToStop.push(mod);
        addOsc('triangle', 1, 0.25, detune || 4);
        addVibrato(carrier);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.008);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'harpsichord': {
        addOsc(tone.waveform ?? 'sawtooth', 1, 0.55);
        addOsc('square', 2, 0.22, detune || 4);
        if (tone.subLevel) addOsc('sawtooth', 0.5, tone.subLevel * 0.45);
        filter.frequency.setValueAtTime(Math.min(14000, freq * 7 * brightness), now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), now + decay);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.004);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'organ':
      case 'accordion': {
        const partials = [
          [0.5, tone.subLevel ?? 0.35],
          [1, 0.65],
          [2, 0.38],
          [3, 0.2],
          [4, 0.12],
        ];
        for (const [ratio, amp] of partials) {
          const osc = addOsc(inst.archetype === 'accordion' ? 'sawtooth' : 'sine', ratio, amp, detune ? (ratio % 2 === 0 ? detune : -detune * 0.5) : 0);
          addVibrato(osc);
        }
        if (detune) addVibrato(addOsc('triangle', 1, 0.3, detune));
        env.gain.linearRampToValueAtTime(peakGain * 0.85, now + attack);
        break;
      }
      case 'guitar_nylon':
      case 'guitar_clean':
      case 'guitar_muted':
      case 'ethnic_pluck': {
        const o1 = addOsc('sawtooth', 1, 0.5);
        const o2 = addOsc('triangle', 1, 0.45, detune || 4);
        if (tone.subLevel) addOsc('sine', 2, tone.subLevel * 0.45);
        if (inst.id === 'sitar') addOsc('sawtooth', 1.5, 0.22, detune);
        addVibrato(o1);
        addVibrato(o2);
        filter.frequency.setValueAtTime(Math.min(12000, freq * 6 * brightness), now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.4), now + Math.min(0.6, decay));
        env.gain.linearRampToValueAtTime(peakGain, now + 0.005);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'guitar_dist': {
        const shaper = ctx.createWaveShaper();
        shaper.curve = createDistortionCurve(65);
        shaper.oversample = '2x';
        env.disconnect();
        env.connect(shaper);
        shaper.connect(filter);
        addVibrato(addOsc('sawtooth', 1, 0.55));
        addVibrato(addOsc('square', 1, 0.3, detune || 6));
        filter.frequency.setValueAtTime(Math.min(6500, 2600 * brightness), now);
        env.gain.linearRampToValueAtTime(peakGain * 0.72, now + 0.01);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * 0.55 * sustain), now + decay);
        break;
      }
      case 'bass_acoustic':
      case 'bass_electric':
      case 'bass_slap':
      case 'bass_synth': {
        const wave = inst.archetype === 'bass_synth' ? 'sawtooth' : inst.archetype === 'bass_acoustic' ? 'triangle' : 'sawtooth';
        addOsc(wave, 1, 0.7);
        addOsc('sine', 0.5, 0.35);
        if (detune) addOsc('sawtooth', 1, 0.35, detune);
        const slapMult = inst.archetype === 'bass_slap' ? 9 : 5;
        filter.frequency.setValueAtTime(Math.min(9000, freq * slapMult * brightness), now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(140, freq * 1.5), now + 0.25);
        env.gain.linearRampToValueAtTime(peakGain * 1.1, now + 0.006);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'strings':
      case 'pad':
      case 'choir': {
        const spread = detune || 12;
        const w = inst.archetype === 'choir' ? 'sawtooth' : 'sawtooth';
        addVibrato(addOsc(w, 1, 0.36, -spread));
        addVibrato(addOsc(w, 1, 0.36, 0));
        addVibrato(addOsc(w, 1, 0.36, spread));
        if (tone.subLevel) addOsc('triangle', 0.5, tone.subLevel * 0.4);
        if (inst.archetype === 'choir') {
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(inst.id === 'voice-oohs' ? 620 : 1050, now);
          filter.Q.value = 2.4;
        }
        env.gain.linearRampToValueAtTime(peakGain * 0.85, now + Math.max(0.04, attack));
        env.gain.linearRampToValueAtTime(peakGain * 0.85 * sustain, now + attack + 0.3);
        break;
      }
      case 'pizzicato': {
        addOsc('triangle', 1, 0.75);
        addOsc('sawtooth', 2, 0.22);
        filter.frequency.setValueAtTime(Math.min(8000, freq * 4.5 * brightness), now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.1), now + 0.22);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.004);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        break;
      }
      case 'brass':
      case 'synth_brass': {
        addVibrato(addOsc('sawtooth', 1, 0.5, -(detune || 6)));
        addVibrato(addOsc('sawtooth', 1, 0.5, detune || 6));
        if (tone.subLevel) addOsc('sawtooth', 0.5, tone.subLevel * 0.45);
        filter.frequency.setValueAtTime(Math.max(260, freq * 1.1), now);
        filter.frequency.linearRampToValueAtTime(Math.min(11000, freq * 4.8 * brightness), now + Math.max(0.03, attack + 0.04));
        env.gain.linearRampToValueAtTime(peakGain * 0.9, now + attack);
        env.gain.linearRampToValueAtTime(peakGain * 0.78 * sustain, now + attack + 0.25);
        break;
      }
      case 'sax':
      case 'reed':
      case 'ethnic_reed': {
        const w = tone.waveform ?? (inst.archetype === 'sax' ? 'sawtooth' : 'square');
        addVibrato(addOsc(w, 1, 0.65));
        if (tone.subLevel) addOsc('sawtooth', 0.5, tone.subLevel * 0.5);
        if (detune) addOsc(w, 1, 0.35, detune);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(Math.min(7000, freq * 2.5 * brightness), now);
        filter.Q.value = inst.archetype === 'ethnic_reed' ? 3.2 : 1.4;
        env.gain.linearRampToValueAtTime(peakGain * 0.9, now + attack);
        break;
      }
      case 'flute': {
        addVibrato(addOsc('sine', 1, 0.72));
        addOsc('triangle', 2, 0.16);
        // Breath noise component
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer!;
        noise.loop = true;
        const nFilter = ctx.createBiquadFilter();
        nFilter.type = 'bandpass';
        nFilter.frequency.value = Math.min(6000, freq * 2.1);
        nFilter.Q.value = 3.0;
        const nGain = ctx.createGain();
        nGain.gain.value = (tone.noiseLevel ?? 0.14) * peakGain * 0.9;
        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(outGain);
        noise.start(now);
        nodesToStop.push(noise);
        env.gain.linearRampToValueAtTime(peakGain * 0.85, now + Math.max(0.03, attack));
        break;
      }
      case 'bell': {
        const ratios = [1, 2.0, 2.756, 4.07];
        const amps = [0.6, 0.3, 0.18, 0.1];
        ratios.forEach((r, idx) => {
          addVibrato(addOsc('sine', r, amps[idx], idx > 0 ? detune : 0));
        });
        if (tone.subLevel) addOsc('sine', 0.5, tone.subLevel * 0.45);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.004);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'mallet': {
        addVibrato(addOsc('sine', 1, 0.75));
        addOsc('triangle', 4, 0.22, detune);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.004);
        env.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain * sustain), now + decay);
        break;
      }
      case 'lead':
      default: {
        const w = tone.waveform ?? 'sawtooth';
        addVibrato(addOsc(w, 1, 0.58, -(detune || 4)));
        if (detune) addVibrato(addOsc(w, 1, 0.42, detune));
        if (inst.id === '5th-saw-wave') {
          addOsc('sawtooth', 1.4983, 0.48); // Perfect 5th
        } else if (tone.subLevel) {
          addOsc(w, 0.5, tone.subLevel * 0.55);
        }
        env.gain.linearRampToValueAtTime(peakGain * 0.88, now + attack);
        break;
      }
    }

    if (tone.vibratoRate && tone.vibratoDepth && lfoTargetOscs.length > 0) {
      lfoOsc = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfoOsc.frequency.setValueAtTime(tone.vibratoRate, now);
      lfoGain.gain.setValueAtTime(tone.vibratoDepth, now);
      lfoOsc.connect(lfoGain);
      for (const target of lfoTargetOscs) {
        lfoGain.connect(target.detune);
      }
      lfoOsc.start(now);
      nodesToStop.push(lfoOsc);
    }

    let stopped = false;
    return {
      sustained: false,
      stop: (immediate = false) => {
        if (stopped) return;
        stopped = true;
        const t = ctx.currentTime;
        const rel = immediate ? 0.02 : Math.max(0.04, release);
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + rel);
        window.setTimeout(() => {
          for (const n of nodesToStop) {
            try {
              n.stop();
            } catch {
              // already stopped
            }
          }
          cleanup();
        }, Math.ceil((rel + 0.05) * 1000));
      },
    };
  }

  private triggerDrumKit(
    ctx: AudioContext,
    midi: number,
    style: NonNullable<InstrumentDefinition['tone']>['drumStyle'],
    vel: number,
    now: number
  ): ActiveVoice {
    // Map C2..C7 (MIDI 36..96) cleanly across authentic GM drum voices
    const slot = midi % 12;
    const isElectronic = style === 'electronic' || style === 'analog';
    const isBrush = style === 'brush';
    const isPower = style === 'power' || style === 'room';

    if (style === 'sfx') {
      const fxList = ['gunshot', 'bird', 'telephone', 'door', 'siren', 'explosion', 'carcrash', 'scifi', 'burst', 'thunder', 'heartbeat', 'footsteps'];
      return this.triggerSfx(ctx, midi, midiToFrequency(midi), fxList[slot % fxList.length], vel, now);
    }

    const { input: out, cleanup } = this.createVoiceOutput(ctx, style === 'room' || style === 'orchestra' ? 1.1 : 0.45);
    const nodes: AudioScheduledSourceNode[] = [];

    const playKick = (pitchStart: number, pitchEnd: number, len: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitchStart, now);
      osc.frequency.exponentialRampToValueAtTime(pitchEnd, now + 0.09);
      g.gain.setValueAtTime(0.65 * vel, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + len + 0.02);
      nodes.push(osc);
    };

    const playNoiseHit = (filterType: BiquadFilterType, cutoff: number, q: number, len: number, gainAmt: number) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(cutoff, now);
      flt.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainAmt * vel, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      src.connect(flt);
      flt.connect(g);
      g.connect(out);
      src.start(now);
      src.stop(now + len + 0.02);
      nodes.push(src);
    };

    // GM-style layout per octave & semitone
    if (midi === 36 || midi === 35 || slot === 0) {
      // Kick drum
      playKick(isElectronic ? 145 : 120, isElectronic ? 38 : 44, style === 'analog' ? 0.55 : isPower ? 0.36 : 0.28);
    } else if (midi === 38 || midi === 40 || slot === 2 || slot === 4) {
      // Snare / Rim
      playKick(190, 95, 0.12);
      playNoiseHit('highpass', isBrush ? 1800 : 1200, 0.8, isBrush ? 0.32 : isPower ? 0.26 : 0.18, isBrush ? 0.28 : 0.42);
    } else if (midi === 39 || slot === 3) {
      // Hand clap
      playNoiseHit('bandpass', 1400, 1.8, 0.22, 0.48);
    } else if (slot === 6 || slot === 8 || midi === 42 || midi === 44) {
      // Closed Hi-Hat
      playNoiseHit('highpass', isElectronic ? 7500 : 6500, 1.4, 0.075, 0.28);
    } else if (slot === 10 || midi === 46) {
      // Open Hi-Hat
      playNoiseHit('highpass', 6200, 1.2, 0.42, 0.32);
    } else if (slot === 1 || slot === 11) {
      // Crash / Ride cymbal
      playNoiseHit('highpass', 4800, 0.9, 0.95, 0.34);
    } else {
      // Pitched Toms / Percussion scaled across C2..C7
      const tomFreq = Math.max(65, Math.min(580, midiToFrequency(midi) * 0.42));
      playKick(tomFreq * 1.45, tomFreq * 0.85, isElectronic ? 0.32 : 0.25);
    }

    const timer = window.setTimeout(cleanup, 1200);
    return {
      sustained: false,
      stop: (immediate) => {
        if (immediate) {
          window.clearTimeout(timer);
          for (const n of nodes) {
            try { n.stop(); } catch {}
          }
          cleanup();
        }
      },
    };
  }

  private triggerSinglePercussion(
    ctx: AudioContext,
    freq: number,
    percType: NonNullable<InstrumentDefinition['tone']>['percType'],
    vel: number,
    now: number
  ): ActiveVoice {
    const { input: out, cleanup } = this.createVoiceOutput(ctx, 0.85);
    const nodes: AudioScheduledSourceNode[] = [];

    if (percType === 'revcymbal') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      const flt = ctx.createBiquadFilter();
      flt.type = 'highpass';
      flt.frequency.value = 3400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.4 * vel, now + 0.95);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      src.connect(flt);
      flt.connect(g);
      g.connect(out);
      src.start(now);
      src.stop(now + 1.2);
      nodes.push(src);
    } else if (percType === 'orchhit') {
      [1, 1.25, 1.5, 2].forEach((r) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * r, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.16 * vel, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.6);
        nodes.push(osc);
      });
    } else if (percType === 'cowbell' || percType === 'agogo' || percType === 'steeldrum') {
      const ratios = percType === 'steeldrum' ? [1, 2, 3.01] : [1, 1.48];
      ratios.forEach((r, idx) => {
        const osc = ctx.createOscillator();
        osc.type = percType === 'steeldrum' ? 'triangle' : 'square';
        osc.frequency.setValueAtTime(freq * r, now);
        const flt = ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = freq * 1.4;
        flt.Q.value = percType === 'steeldrum' ? 1.5 : 3.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime((idx === 0 ? 0.3 : 0.16) * vel, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (percType === 'steeldrum' ? 0.75 : 0.25));
        osc.connect(flt);
        flt.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.8);
        nodes.push(osc);
      });
    } else if (percType === 'woodblock' || percType === 'castanets') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.min(3000, freq * 2.2), now);
      osc.frequency.exponentialRampToValueAtTime(Math.min(1800, freq * 1.4), now + 0.04);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.45 * vel, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (percType === 'castanets' ? 0.07 : 0.11));
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.14);
      nodes.push(osc);
    } else {
      // Timpani, Taiko, Tom, 808 Tom, Synth Drum
      const osc = ctx.createOscillator();
      osc.type = percType === '808tom' ? 'sine' : 'triangle';
      const baseFreq = percType === 'taiko' || percType === 'timpani' ? freq * 0.45 : freq * 0.7;
      osc.frequency.setValueAtTime(baseFreq * (percType === 'synthdrum' ? 2.2 : 1.5), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(36, baseFreq * 0.85), now + 0.14);
      const g = ctx.createGain();
      const dur = percType === 'timpani' ? 0.95 : percType === 'taiko' ? 0.7 : 0.42;
      g.gain.setValueAtTime(0.55 * vel, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.05);
      nodes.push(osc);
    }

    const timer = window.setTimeout(cleanup, 1300);
    return {
      sustained: false,
      stop: (immediate) => {
        if (immediate) {
          window.clearTimeout(timer);
          for (const n of nodes) {
            try { n.stop(); } catch {}
          }
          cleanup();
        }
      },
    };
  }

  private triggerSfx(
    ctx: AudioContext,
    midi: number,
    freq: number,
    fxType: string,
    vel: number,
    now: number
  ): ActiveVoice {
    const { input: out, cleanup } = this.createVoiceOutput(ctx, 0.9);
    const nodes: AudioScheduledSourceNode[] = [];
    const env = ctx.createGain();
    env.connect(out);

    const playNoise = (filterType: BiquadFilterType, startFreq: number, endFreq: number, q: number, dur: number, peak = 0.4) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      src.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(startFreq, now);
      if (endFreq !== startFreq) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      }
      flt.Q.value = q;
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(peak * vel, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(flt);
      flt.connect(env);
      src.start(now);
      src.stop(now + dur + 0.04);
      nodes.push(src);
    };

    switch (fxType) {
      case 'bird': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        const base = Math.max(900, Math.min(3400, freq * 3));
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(base * 0.9, now + 0.16);
        osc.frequency.exponentialRampToValueAtTime(base * 1.55, now + 0.25);
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.28 * vel, now + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(env);
        osc.start(now);
        osc.stop(now + 0.36);
        nodes.push(osc);
        break;
      }
      case 'telephone': {
        [980, 1240].forEach((f) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f * (freq / 261.63) * 0.5 + f * 0.5, now);
          osc.connect(env);
          osc.start(now);
          osc.stop(now + 0.65);
          nodes.push(osc);
        });
        env.gain.setValueAtTime(0.2 * vel, now);
        env.gain.setValueAtTime(0.001, now + 0.28);
        env.gain.setValueAtTime(0.2 * vel, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);
        break;
      }
      case 'siren':
      case 'scifi':
      case 'starship': {
        const osc = ctx.createOscillator();
        osc.type = fxType === 'siren' ? 'triangle' : 'sawtooth';
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        osc.frequency.setValueAtTime(fxType === 'starship' ? freq * 0.5 : freq, now);
        lfo.frequency.setValueAtTime(fxType === 'siren' ? 2.4 : 6.5, now);
        lfoGain.gain.setValueAtTime(fxType === 'siren' ? freq * 0.35 : freq * 0.5, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.25 * vel, now + 0.06);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(env);
        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 1.15);
        osc.stop(now + 1.15);
        nodes.push(osc, lfo);
        break;
      }
      case 'heartbeat': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(70, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.12);
        env.gain.setValueAtTime(0.5 * vel, now);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        env.gain.setValueAtTime(0.36 * vel, now + 0.22);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
        osc.connect(env);
        osc.start(now);
        osc.stop(now + 0.42);
        nodes.push(osc);
        break;
      }
      case 'gunshot':
      case 'explosion':
      case 'carcrash':
      case 'thunder': {
        const dur = fxType === 'gunshot' ? 0.35 : 1.45;
        playNoise('lowpass', fxType === 'gunshot' ? 4200 : 1200, 90, 1.1, dur, 0.55);
        break;
      }
      case 'helicopter':
      case 'train':
      case 'carengine': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(Math.max(45, freq * 0.28), now);
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = 340;
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.frequency.value = fxType === 'helicopter' ? 11 : 7;
        lfoG.gain.value = 0.2;
        lfo.connect(lfoG);
        lfoG.connect(env.gain);
        env.gain.setValueAtTime(0.28 * vel, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(flt);
        flt.connect(env);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 1.15);
        lfo.stop(now + 1.15);
        nodes.push(osc, lfo);
        break;
      }
      case 'doorcreaking': {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140 + (midi % 12) * 12, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.45);
        osc.frequency.linearRampToValueAtTime(165, now + 0.8);
        const flt = ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = 900;
        flt.Q.value = 6;
        env.gain.setValueAtTime(0.28 * vel, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        osc.connect(flt);
        flt.connect(env);
        osc.start(now);
        osc.stop(now + 0.9);
        nodes.push(osc);
        break;
      }
      case 'door':
      case 'footsteps':
      case 'cut':
      case 'fret': {
        playNoise('bandpass', Math.min(4500, freq * 3), 260, 2.0, 0.14, 0.45);
        break;
      }
      case 'carpass':
      case 'carstop':
      case 'jetplane':
      case 'wind':
      case 'seashore':
      case 'rain':
      case 'applause':
      case 'breath':
      case 'burst':
      default: {
        const dur = fxType === 'burst' || fxType === 'breath' ? 0.32 : 1.25;
        const fStart = fxType === 'carpass' ? 2800 : fxType === 'rain' || fxType === 'applause' ? 3200 : Math.min(3600, freq * 2.5);
        const fEnd = fxType === 'carpass' || fxType === 'carstop' ? 220 : fStart * 0.7;
        playNoise('bandpass', fStart, fEnd, fxType === 'wind' ? 4.5 : 1.0, dur, 0.36);
        break;
      }
    }

    let stopped = false;
    const timer = window.setTimeout(cleanup, 1650);
    return {
      sustained: false,
      stop: (immediate) => {
        if (stopped) return;
        stopped = true;
        if (immediate) {
          window.clearTimeout(timer);
          for (const n of nodes) {
            try { n.stop(); } catch {}
          }
          cleanup();
        } else {
          const t = ctx.currentTime;
          env.gain.cancelScheduledValues(t);
          env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
          env.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        }
      },
    };
  }
}

export const synthEngine = new StudioSynthEngine();
