export type InstrumentCategory =
  | 'Piano'
  | 'Chromatic & Mallet'
  | 'Organ'
  | 'Guitar'
  | 'Bass'
  | 'Strings & Ensemble'
  | 'Brass'
  | 'Reed & Pipe'
  | 'Synth Lead'
  | 'Synth Pad'
  | 'Synth FX'
  | 'Ethnic'
  | 'Percussive & Drums'
  | 'Sound Effects';

export type SynthArchetype =
  | 'piano'
  | 'epiano'
  | 'harpsichord'
  | 'organ'
  | 'accordion'
  | 'guitar_clean'
  | 'guitar_nylon'
  | 'guitar_dist'
  | 'guitar_muted'
  | 'guitar_fx'
  | 'bass_acoustic'
  | 'bass_electric'
  | 'bass_slap'
  | 'bass_synth'
  | 'strings'
  | 'pizzicato'
  | 'choir'
  | 'brass'
  | 'synth_brass'
  | 'sax'
  | 'reed'
  | 'flute'
  | 'mallet'
  | 'bell'
  | 'lead'
  | 'pad'
  | 'ethnic_pluck'
  | 'ethnic_reed'
  | 'drum_kit'
  | 'drum_single'
  | 'sfx';

export interface InstrumentDefinition {
  id: string;
  name: string;
  category: InstrumentCategory;
  midiProgram: number; // 0-127 GM/GS program number
  isDrumKit?: boolean; // Routes to MIDI channel 10 (index 9)
  archetype: SynthArchetype;
  tone?: {
    brightness?: number; // 0.1 - 2.5 multiplier on cutoff
    attack?: number; // seconds
    decay?: number; // seconds
    sustain?: number; // 0 - 1
    release?: number; // seconds
    detune?: number; // cents
    vibratoRate?: number; // Hz
    vibratoDepth?: number; // cents
    waveform?: OscillatorType;
    subLevel?: number;
    noiseLevel?: number;
    fxType?: string;
    drumStyle?: 'standard' | 'room' | 'power' | 'electronic' | 'analog' | 'jazz' | 'brush' | 'orchestra' | 'sfx';
    percType?: 'tom' | '808tom' | 'agogo' | 'castanets' | 'cowbell' | 'taiko' | 'timpani' | 'woodblock' | 'synthdrum' | 'steeldrum' | 'revcymbal' | 'orchhit';
  };
}

export const INSTRUMENT_CATEGORIES: readonly InstrumentCategory[] = [
  'Piano',
  'Chromatic & Mallet',
  'Organ',
  'Guitar',
  'Bass',
  'Strings & Ensemble',
  'Brass',
  'Reed & Pipe',
  'Synth Lead',
  'Synth Pad',
  'Synth FX',
  'Ethnic',
  'Percussive & Drums',
  'Sound Effects',
] as const;

export const INSTRUMENTS: readonly InstrumentDefinition[] = [
  // Piano
  { id: 'acoustic-piano', name: 'Acoustic Piano', category: 'Piano', midiProgram: 0, archetype: 'piano', tone: { brightness: 1.0, decay: 1.4, sustain: 0.25, release: 0.35 } },
  { id: 'piano-bright', name: 'Piano Bright', category: 'Piano', midiProgram: 1, archetype: 'piano', tone: { brightness: 1.65, decay: 1.2, sustain: 0.22, release: 0.3 } },
  { id: 'piano-dark', name: 'Piano Dark', category: 'Piano', midiProgram: 0, archetype: 'piano', tone: { brightness: 0.55, decay: 1.6, sustain: 0.3, release: 0.42 } },
  { id: 'piano-wide', name: 'Piano Wide', category: 'Piano', midiProgram: 1, archetype: 'piano', tone: { brightness: 1.2, detune: 9, decay: 1.5, sustain: 0.28, release: 0.45 } },
  { id: 'electric-grand-piano', name: 'Electric Grand Piano', category: 'Piano', midiProgram: 2, archetype: 'epiano', tone: { brightness: 1.35, detune: 5, decay: 1.3, sustain: 0.22, release: 0.32 } },
  { id: 'honky-tonk-piano', name: 'Honky Tonk Piano', category: 'Piano', midiProgram: 3, archetype: 'piano', tone: { brightness: 1.35, detune: 18, decay: 1.1, sustain: 0.2, release: 0.28 } },
  { id: 'electric-piano-1', name: 'Electric Piano 1', category: 'Piano', midiProgram: 4, archetype: 'epiano', tone: { brightness: 0.95, vibratoRate: 4.2, vibratoDepth: 8, decay: 1.6, sustain: 0.28, release: 0.4 } },
  { id: 'detuned-ep-1', name: 'Detuned EP 1', category: 'Piano', midiProgram: 5, archetype: 'epiano', tone: { brightness: 1.25, detune: 14, vibratoRate: 5.0, vibratoDepth: 10, decay: 1.5, sustain: 0.3, release: 0.45 } },
  { id: 'harpsichord', name: 'Harpsichord', category: 'Piano', midiProgram: 6, archetype: 'harpsichord', tone: { brightness: 1.8, decay: 0.85, sustain: 0.12, release: 0.15 } },
  { id: 'coupled-hps', name: 'Coupled Hps.', category: 'Piano', midiProgram: 6, archetype: 'harpsichord', tone: { brightness: 2.0, detune: 7, subLevel: 0.55, decay: 0.95, sustain: 0.15, release: 0.18 } },
  { id: 'clavi', name: 'Clavi', category: 'Piano', midiProgram: 7, archetype: 'harpsichord', tone: { brightness: 1.4, decay: 0.55, sustain: 0.18, release: 0.12, waveform: 'sawtooth' } },

  // Chromatic & Mallet
  { id: 'celeste', name: 'Celeste', category: 'Chromatic & Mallet', midiProgram: 8, archetype: 'bell', tone: { brightness: 1.1, decay: 1.1, sustain: 0.1, release: 0.4 } },
  { id: 'glockenspiel', name: 'Glockenspiel', category: 'Chromatic & Mallet', midiProgram: 9, archetype: 'bell', tone: { brightness: 2.1, decay: 1.4, sustain: 0.05, release: 0.5 } },
  { id: 'music-box', name: 'Music Box', category: 'Chromatic & Mallet', midiProgram: 10, archetype: 'bell', tone: { brightness: 1.6, decay: 0.9, sustain: 0.04, release: 0.35 } },
  { id: 'vibraphone', name: 'Vibraphone', category: 'Chromatic & Mallet', midiProgram: 11, archetype: 'mallet', tone: { brightness: 0.95, vibratoRate: 5.5, vibratoDepth: 18, decay: 1.8, sustain: 0.12, release: 0.55 } },
  { id: 'marimba', name: 'Marimba', category: 'Chromatic & Mallet', midiProgram: 12, archetype: 'mallet', tone: { brightness: 0.75, decay: 0.45, sustain: 0.04, release: 0.2 } },
  { id: 'wide-marimba', name: 'Wide Marimba', category: 'Chromatic & Mallet', midiProgram: 12, archetype: 'mallet', tone: { brightness: 0.85, detune: 11, decay: 0.52, sustain: 0.06, release: 0.25 } },
  { id: 'xylophone', name: 'Xylophone', category: 'Chromatic & Mallet', midiProgram: 13, archetype: 'mallet', tone: { brightness: 1.75, decay: 0.3, sustain: 0.02, release: 0.14 } },
  { id: 'tubular-bells', name: 'Tubular Bells', category: 'Chromatic & Mallet', midiProgram: 14, archetype: 'bell', tone: { brightness: 1.35, decay: 2.6, sustain: 0.15, release: 0.9 } },
  { id: 'carillon', name: 'Carillon', category: 'Chromatic & Mallet', midiProgram: 14, archetype: 'bell', tone: { brightness: 1.6, detune: 6, decay: 2.4, sustain: 0.12, release: 0.85 } },
  { id: 'church-bell', name: 'Church Bell', category: 'Chromatic & Mallet', midiProgram: 14, archetype: 'bell', tone: { brightness: 1.2, subLevel: 0.65, decay: 3.0, sustain: 0.18, release: 1.1 } },
  { id: 'dulcimer', name: 'Dulcimer', category: 'Chromatic & Mallet', midiProgram: 15, archetype: 'ethnic_pluck', tone: { brightness: 1.4, detune: 8, decay: 1.2, sustain: 0.1, release: 0.3 } },
  { id: 'tinke-bell', name: 'Tinke Bell', category: 'Chromatic & Mallet', midiProgram: 112, archetype: 'bell', tone: { brightness: 2.2, decay: 0.9, sustain: 0.05, release: 0.45 } },
  { id: 'syn-mallet', name: 'Syn Mallet', category: 'Chromatic & Mallet', midiProgram: 98, archetype: 'mallet', tone: { brightness: 1.35, detune: 6, decay: 0.7, sustain: 0.08, release: 0.25 } },

  // Organ
  { id: 'organ-1', name: 'Organ 1', category: 'Organ', midiProgram: 16, archetype: 'organ', tone: { brightness: 1.0, vibratoRate: 5.8, vibratoDepth: 9, release: 0.1 } },
  { id: 'detuned-or-1', name: 'Detuned Or.1', category: 'Organ', midiProgram: 17, archetype: 'organ', tone: { brightness: 1.2, detune: 14, vibratoRate: 6.2, vibratoDepth: 11, release: 0.12 } },
  { id: 'church-org-1', name: 'Church Org.1', category: 'Organ', midiProgram: 19, archetype: 'organ', tone: { brightness: 1.15, subLevel: 0.8, detune: 7, release: 0.35 } },
  { id: 'reed-organ', name: 'Reed Organ', category: 'Organ', midiProgram: 20, archetype: 'accordion', tone: { brightness: 0.9, attack: 0.04, detune: 4, release: 0.18 } },
  { id: 'accordion-1', name: 'Accordion 1', category: 'Organ', midiProgram: 21, archetype: 'accordion', tone: { brightness: 1.2, detune: 12, attack: 0.03, release: 0.15 } },
  { id: 'harmonica', name: 'Harmonica', category: 'Organ', midiProgram: 22, archetype: 'reed', tone: { brightness: 1.15, vibratoRate: 5.2, vibratoDepth: 16, attack: 0.035, release: 0.12 } },
  { id: 'bandoneon', name: 'Bandoneon', category: 'Organ', midiProgram: 23, archetype: 'accordion', tone: { brightness: 1.35, detune: 6, attack: 0.025, release: 0.14 } },

  // Guitar
  { id: 'nylon-guitar', name: 'Nylon Guitar', category: 'Guitar', midiProgram: 24, archetype: 'guitar_nylon', tone: { brightness: 0.9, decay: 1.1, sustain: 0.15, release: 0.25 } },
  { id: 'steel-guitar', name: 'Steel Guitar', category: 'Guitar', midiProgram: 25, archetype: 'guitar_clean', tone: { brightness: 1.35, decay: 1.2, sustain: 0.16, release: 0.28 } },
  { id: '12-string-guitar', name: '12-String Guitar', category: 'Guitar', midiProgram: 25, archetype: 'guitar_clean', tone: { brightness: 1.5, detune: 12, subLevel: 0.45, decay: 1.35, sustain: 0.18, release: 0.3 } },
  { id: 'jazz-guitar', name: 'Jazz Guitar', category: 'Guitar', midiProgram: 26, archetype: 'guitar_nylon', tone: { brightness: 0.65, decay: 1.0, sustain: 0.22, release: 0.25 } },
  { id: 'hawaiian-guitar', name: 'Hawaiian Guitar', category: 'Guitar', midiProgram: 26, archetype: 'guitar_clean', tone: { brightness: 1.1, vibratoRate: 4.8, vibratoDepth: 22, decay: 1.5, sustain: 0.35, release: 0.35 } },
  { id: 'electric-guitar-clean', name: 'Electric Guitar Clean', category: 'Guitar', midiProgram: 27, archetype: 'guitar_clean', tone: { brightness: 1.2, decay: 1.2, sustain: 0.2, release: 0.25 } },
  { id: 'electric-60s-guitar', name: 'Electric 60s Guitar', category: 'Guitar', midiProgram: 27, archetype: 'guitar_clean', tone: { brightness: 1.55, vibratoRate: 4.5, vibratoDepth: 12, decay: 1.0, sustain: 0.22, release: 0.28 } },
  { id: 'electric-chorus-guitar', name: 'Electric Chorus Guitar', category: 'Guitar', midiProgram: 27, archetype: 'guitar_clean', tone: { brightness: 1.25, detune: 15, vibratoRate: 3.0, vibratoDepth: 14, decay: 1.4, sustain: 0.25, release: 0.32 } },
  { id: 'electric-doubled-guitar', name: 'Electric Doubled Guitar', category: 'Guitar', midiProgram: 27, archetype: 'guitar_clean', tone: { brightness: 1.3, detune: 18, decay: 1.3, sustain: 0.24, release: 0.3 } },
  { id: 'electric-funk-guitar', name: 'Electric Funk Guitar', category: 'Guitar', midiProgram: 28, archetype: 'guitar_muted', tone: { brightness: 1.5, decay: 0.28, sustain: 0.08, release: 0.1 } },
  { id: 'electric-muted-guitar', name: 'Electric Muted Guitar', category: 'Guitar', midiProgram: 28, archetype: 'guitar_muted', tone: { brightness: 0.85, decay: 0.2, sustain: 0.05, release: 0.08 } },
  { id: 'overdriven-guitar', name: 'Overdriven Guitar', category: 'Guitar', midiProgram: 29, archetype: 'guitar_dist', tone: { brightness: 1.15, decay: 1.6, sustain: 0.55, release: 0.25 } },
  { id: 'distortion-guitar', name: 'Distortion Guitar', category: 'Guitar', midiProgram: 30, archetype: 'guitar_dist', tone: { brightness: 1.5, decay: 1.8, sustain: 0.7, release: 0.28 } },
  { id: 'distortion-wah', name: 'Distortion Wah', category: 'Guitar', midiProgram: 30, archetype: 'guitar_dist', tone: { brightness: 1.8, vibratoRate: 3.2, vibratoDepth: 10, decay: 1.7, sustain: 0.65, release: 0.28 } },
  { id: 'feedback-guitar', name: 'Feedback Guitar', category: 'Guitar', midiProgram: 30, archetype: 'guitar_dist', tone: { brightness: 1.7, detune: 6, decay: 2.2, sustain: 0.85, release: 0.45 } },
  { id: 'guitar-harmonics', name: 'Guitar Harmonics', category: 'Guitar', midiProgram: 31, archetype: 'bell', tone: { brightness: 1.4, decay: 1.5, sustain: 0.1, release: 0.45 } },
  { id: 'guitar-cut-noise', name: 'Guitar Cut Noise', category: 'Guitar', midiProgram: 120, archetype: 'guitar_fx', tone: { fxType: 'cut' } },
  { id: 'guitar-fret-noise', name: 'Guitar Fret Noise', category: 'Guitar', midiProgram: 120, archetype: 'guitar_fx', tone: { fxType: 'fret' } },

  // Bass
  { id: 'acoustic-bass-1', name: 'Acoustic Bass 1', category: 'Bass', midiProgram: 32, archetype: 'bass_acoustic', tone: { brightness: 0.7, decay: 0.9, sustain: 0.2, release: 0.22 } },
  { id: 'electric-finger-bass', name: 'Electric Finger Bass', category: 'Bass', midiProgram: 33, archetype: 'bass_electric', tone: { brightness: 0.85, decay: 0.8, sustain: 0.35, release: 0.18 } },
  { id: 'electric-pick-bass', name: 'Electric Pick Bass', category: 'Bass', midiProgram: 34, archetype: 'bass_electric', tone: { brightness: 1.35, decay: 0.65, sustain: 0.3, release: 0.16 } },
  { id: 'fretless-bass', name: 'Fretless Bass', category: 'Bass', midiProgram: 35, archetype: 'bass_electric', tone: { brightness: 0.95, vibratoRate: 4.5, vibratoDepth: 14, decay: 1.0, sustain: 0.42, release: 0.24 } },
  { id: 'slap-bass-1', name: 'Slap Bass 1', category: 'Bass', midiProgram: 36, archetype: 'bass_slap', tone: { brightness: 1.7, decay: 0.4, sustain: 0.2, release: 0.15 } },
  { id: 'synth-bass-1', name: 'Synth Bass 1', category: 'Bass', midiProgram: 38, archetype: 'bass_synth', tone: { brightness: 1.25, decay: 0.45, sustain: 0.4, release: 0.16 } },
  { id: 'synthbass-101', name: 'SynthBass 101', category: 'Bass', midiProgram: 38, archetype: 'bass_synth', tone: { brightness: 1.55, decay: 0.35, sustain: 0.32, release: 0.14 } },
  { id: 'rubber-bass', name: 'Rubber Bass', category: 'Bass', midiProgram: 39, archetype: 'bass_synth', tone: { brightness: 1.1, detune: 8, decay: 0.55, sustain: 0.35, release: 0.2 } },

  // Strings & Ensemble
  { id: 'violin', name: 'Violin', category: 'Strings & Ensemble', midiProgram: 40, archetype: 'strings', tone: { brightness: 1.25, attack: 0.08, vibratoRate: 5.2, vibratoDepth: 15, sustain: 0.85, release: 0.25 } },
  { id: 'viola', name: 'Viola', category: 'Strings & Ensemble', midiProgram: 41, archetype: 'strings', tone: { brightness: 0.95, attack: 0.09, vibratoRate: 4.8, vibratoDepth: 13, sustain: 0.85, release: 0.28 } },
  { id: 'cello', name: 'Cello', category: 'Strings & Ensemble', midiProgram: 42, archetype: 'strings', tone: { brightness: 0.8, attack: 0.1, vibratoRate: 4.4, vibratoDepth: 14, sustain: 0.88, release: 0.32 } },
  { id: 'contrabass', name: 'Contrabass', category: 'Strings & Ensemble', midiProgram: 43, archetype: 'strings', tone: { brightness: 0.6, attack: 0.12, subLevel: 0.5, sustain: 0.85, release: 0.35 } },
  { id: 'tremolo-strings', name: 'Tremolo Strings', category: 'Strings & Ensemble', midiProgram: 44, archetype: 'strings', tone: { brightness: 1.15, attack: 0.06, vibratoRate: 11.5, vibratoDepth: 22, detune: 12, sustain: 0.9, release: 0.35 } },
  { id: 'pizzcato-strings', name: 'Pizzcato Strings', category: 'Strings & Ensemble', midiProgram: 45, archetype: 'pizzicato', tone: { brightness: 1.1, decay: 0.32, sustain: 0.04, release: 0.15 } },
  { id: 'harp', name: 'Harp', category: 'Strings & Ensemble', midiProgram: 46, archetype: 'guitar_nylon', tone: { brightness: 1.2, decay: 1.6, sustain: 0.1, release: 0.5 } },
  { id: 'strings-1', name: 'Strings 1', category: 'Strings & Ensemble', midiProgram: 48, archetype: 'strings', tone: { brightness: 1.05, attack: 0.16, detune: 14, sustain: 0.9, release: 0.45 } },
  { id: 'orchestra', name: 'Orchestra', category: 'Strings & Ensemble', midiProgram: 48, archetype: 'strings', tone: { brightness: 1.2, attack: 0.14, detune: 16, subLevel: 0.4, sustain: 0.9, release: 0.5 } },
  { id: 'tutti', name: 'Tutti', category: 'Strings & Ensemble', midiProgram: 49, archetype: 'brass', tone: { brightness: 1.4, attack: 0.07, detune: 15, subLevel: 0.45, sustain: 0.85, release: 0.4 } },
  { id: 'sforzsando', name: 'Sforzsando', category: 'Strings & Ensemble', midiProgram: 49, archetype: 'brass', tone: { brightness: 1.65, attack: 0.015, decay: 0.35, sustain: 0.65, detune: 14, release: 0.3 } },
  { id: 'synth-strings-1', name: 'Synth Strings 1', category: 'Strings & Ensemble', midiProgram: 50, archetype: 'strings', tone: { brightness: 1.3, attack: 0.14, detune: 18, sustain: 0.92, release: 0.5 } },
  { id: 'choir-aahs', name: 'Choir Aahs', category: 'Strings & Ensemble', midiProgram: 52, archetype: 'choir', tone: { brightness: 1.0, attack: 0.18, detune: 14, sustain: 0.9, release: 0.5 } },
  { id: 'voice-oohs', name: 'Voice Oohs', category: 'Strings & Ensemble', midiProgram: 53, archetype: 'choir', tone: { brightness: 0.72, attack: 0.15, detune: 10, sustain: 0.9, release: 0.45 } },
  { id: 'synth-voice', name: 'Synth Voice', category: 'Strings & Ensemble', midiProgram: 54, archetype: 'choir', tone: { brightness: 1.15, attack: 0.1, detune: 12, sustain: 0.88, release: 0.4 } },
  { id: 'solo-vox', name: 'Solo Vox', category: 'Strings & Ensemble', midiProgram: 85, archetype: 'choir', tone: { brightness: 1.05, attack: 0.07, vibratoRate: 5.0, vibratoDepth: 15, sustain: 0.85, release: 0.3 } },
  { id: 'orchestra-hit-1', name: 'Orchestra Hit 1', category: 'Strings & Ensemble', midiProgram: 55, archetype: 'drum_single', tone: { percType: 'orchhit' } },

  // Brass
  { id: 'trumpet', name: 'Trumpet', category: 'Brass', midiProgram: 56, archetype: 'brass', tone: { brightness: 1.4, attack: 0.035, vibratoRate: 5.2, vibratoDepth: 10, sustain: 0.85, release: 0.18 } },
  { id: 'trombone', name: 'Trombone', category: 'Brass', midiProgram: 57, archetype: 'brass', tone: { brightness: 0.95, attack: 0.05, sustain: 0.85, release: 0.22 } },
  { id: 'tuba', name: 'Tuba', category: 'Brass', midiProgram: 58, archetype: 'brass', tone: { brightness: 0.6, attack: 0.07, subLevel: 0.5, sustain: 0.85, release: 0.28 } },
  { id: 'muted-trumpet', name: 'Muted Trumpet', category: 'Brass', midiProgram: 59, archetype: 'brass', tone: { brightness: 1.85, attack: 0.03, sustain: 0.75, release: 0.15 } },
  { id: 'french-horns', name: 'French Horns', category: 'Brass', midiProgram: 60, archetype: 'brass', tone: { brightness: 0.85, attack: 0.09, detune: 11, sustain: 0.88, release: 0.3 } },
  { id: 'orch-horns', name: 'Orch Horns', category: 'Brass', midiProgram: 60, archetype: 'brass', tone: { brightness: 1.0, attack: 0.08, detune: 14, subLevel: 0.3, sustain: 0.9, release: 0.32 } },
  { id: 'brass-section-1', name: 'Brass Section 1', category: 'Brass', midiProgram: 61, archetype: 'brass', tone: { brightness: 1.3, attack: 0.045, detune: 14, sustain: 0.86, release: 0.25 } },
  { id: 'synth-brass-1', name: 'Synth Brass 1', category: 'Brass', midiProgram: 62, archetype: 'synth_brass', tone: { brightness: 1.45, attack: 0.03, detune: 12, sustain: 0.78, release: 0.25 } },
  { id: 'royal', name: 'Royal', category: 'Brass', midiProgram: 61, archetype: 'synth_brass', tone: { brightness: 1.6, attack: 0.035, detune: 15, subLevel: 0.35, sustain: 0.85, release: 0.3 } },

  // Reed & Pipe
  { id: 'soprano-sax', name: 'Soprano Sax', category: 'Reed & Pipe', midiProgram: 64, archetype: 'sax', tone: { brightness: 1.45, attack: 0.04, vibratoRate: 5.5, vibratoDepth: 14, release: 0.16 } },
  { id: 'alto-sax', name: 'Alto Sax', category: 'Reed & Pipe', midiProgram: 65, archetype: 'sax', tone: { brightness: 1.2, attack: 0.045, vibratoRate: 5.2, vibratoDepth: 14, release: 0.18 } },
  { id: 'sax-1', name: 'Sax 1', category: 'Reed & Pipe', midiProgram: 66, archetype: 'sax', tone: { brightness: 1.1, attack: 0.045, vibratoRate: 5.0, vibratoDepth: 12, release: 0.18 } },
  { id: 'tenor-sax', name: 'Tenor Sax', category: 'Reed & Pipe', midiProgram: 66, archetype: 'sax', tone: { brightness: 0.95, attack: 0.055, vibratoRate: 4.8, vibratoDepth: 14, release: 0.2 } },
  { id: 'baritone-sax', name: 'Baritone Sax', category: 'Reed & Pipe', midiProgram: 67, archetype: 'sax', tone: { brightness: 0.72, attack: 0.06, subLevel: 0.3, release: 0.22 } },
  { id: 'oboe', name: 'Oboe', category: 'Reed & Pipe', midiProgram: 68, archetype: 'reed', tone: { brightness: 1.5, attack: 0.045, vibratoRate: 5.6, vibratoDepth: 11, release: 0.16 } },
  { id: 'english-horn', name: 'English Horn', category: 'Reed & Pipe', midiProgram: 69, archetype: 'reed', tone: { brightness: 1.1, attack: 0.055, vibratoRate: 5.0, vibratoDepth: 11, release: 0.2 } },
  { id: 'bassoon', name: 'Bassoon', category: 'Reed & Pipe', midiProgram: 70, archetype: 'reed', tone: { brightness: 0.78, attack: 0.06, release: 0.2 } },
  { id: 'clarinet-1', name: 'Clarinet 1', category: 'Reed & Pipe', midiProgram: 71, archetype: 'reed', tone: { brightness: 0.9, attack: 0.04, waveform: 'square', vibratoRate: 4.8, vibratoDepth: 8, release: 0.18 } },
  { id: 'piccolo', name: 'Piccolo', category: 'Reed & Pipe', midiProgram: 72, archetype: 'flute', tone: { brightness: 1.6, attack: 0.04, noiseLevel: 0.16, vibratoRate: 5.8, vibratoDepth: 12, release: 0.16 } },
  { id: 'flute', name: 'Flute', category: 'Reed & Pipe', midiProgram: 73, archetype: 'flute', tone: { brightness: 1.0, attack: 0.06, noiseLevel: 0.14, vibratoRate: 5.2, vibratoDepth: 12, release: 0.22 } },
  { id: 'recorder', name: 'Recorder', category: 'Reed & Pipe', midiProgram: 74, archetype: 'flute', tone: { brightness: 1.1, attack: 0.035, noiseLevel: 0.08, release: 0.16 } },
  { id: 'pan-flute', name: 'Pan Flute', category: 'Reed & Pipe', midiProgram: 75, archetype: 'flute', tone: { brightness: 0.92, attack: 0.075, noiseLevel: 0.26, vibratoRate: 4.5, vibratoDepth: 10, release: 0.26 } },
  { id: 'bottle-blow', name: 'Bottle Blow', category: 'Reed & Pipe', midiProgram: 76, archetype: 'flute', tone: { brightness: 0.75, attack: 0.09, noiseLevel: 0.3, release: 0.3 } },
  { id: 'shakuhachi', name: 'Shakuhachi', category: 'Reed & Pipe', midiProgram: 77, archetype: 'flute', tone: { brightness: 1.15, attack: 0.065, noiseLevel: 0.34, vibratoRate: 4.2, vibratoDepth: 16, release: 0.28 } },
  { id: 'whistle', name: 'Whistle', category: 'Reed & Pipe', midiProgram: 78, archetype: 'flute', tone: { brightness: 1.3, attack: 0.03, noiseLevel: 0.04, vibratoRate: 6.0, vibratoDepth: 18, release: 0.15 } },
  { id: 'ocarina', name: 'Ocarina', category: 'Reed & Pipe', midiProgram: 79, archetype: 'flute', tone: { brightness: 0.8, attack: 0.045, noiseLevel: 0.05, vibratoRate: 4.8, vibratoDepth: 10, release: 0.2 } },

  // Synth Lead
  { id: 'square', name: 'Square', category: 'Synth Lead', midiProgram: 80, archetype: 'lead', tone: { waveform: 'square', brightness: 1.2, detune: 5, release: 0.15 } },
  { id: 'doctor-solo', name: 'Doctor Solo', category: 'Synth Lead', midiProgram: 80, archetype: 'lead', tone: { waveform: 'square', brightness: 1.35, detune: 9, vibratoRate: 5.5, vibratoDepth: 14, release: 0.2 } },
  { id: 'saw', name: 'Saw', category: 'Synth Lead', midiProgram: 81, archetype: 'lead', tone: { waveform: 'sawtooth', brightness: 1.4, detune: 8, release: 0.16 } },
  { id: 'sine-wave', name: 'Sine Wave', category: 'Synth Lead', midiProgram: 80, archetype: 'lead', tone: { waveform: 'sine', brightness: 1.0, detune: 0, release: 0.18 } },
  { id: 'syn-calliope', name: 'Syn Calliope', category: 'Synth Lead', midiProgram: 82, archetype: 'flute', tone: { brightness: 1.35, detune: 8, noiseLevel: 0.15, vibratoRate: 5.5, vibratoDepth: 12, release: 0.25 } },
  { id: 'chiffer-lead', name: 'Chiffer Lead', category: 'Synth Lead', midiProgram: 83, archetype: 'lead', tone: { waveform: 'triangle', brightness: 1.45, noiseLevel: 0.18, detune: 7, release: 0.22 } },
  { id: 'charang', name: 'Charang', category: 'Synth Lead', midiProgram: 84, archetype: 'guitar_dist', tone: { brightness: 1.6, detune: 12, sustain: 0.75, release: 0.22 } },
  { id: '5th-saw-wave', name: '5th Saw Wave', category: 'Synth Lead', midiProgram: 86, archetype: 'lead', tone: { waveform: 'sawtooth', brightness: 1.5, detune: 10, subLevel: 0.65, release: 0.24 } },
  { id: 'bass-_-lead', name: 'Bass _ Lead', category: 'Synth Lead', midiProgram: 87, archetype: 'lead', tone: { waveform: 'sawtooth', brightness: 1.3, subLevel: 0.75, detune: 8, release: 0.22 } },

  // Synth Pad
  { id: 'fantasia', name: 'Fantasia', category: 'Synth Pad', midiProgram: 88, archetype: 'pad', tone: { brightness: 1.4, attack: 0.08, detune: 14, sustain: 0.85, release: 0.7 } },
  { id: 'warm-pad', name: 'Warm Pad', category: 'Synth Pad', midiProgram: 89, archetype: 'pad', tone: { brightness: 0.75, attack: 0.35, detune: 16, sustain: 0.92, release: 0.85 } },
  { id: 'polysynth', name: 'Polysynth', category: 'Synth Pad', midiProgram: 90, archetype: 'pad', tone: { brightness: 1.55, attack: 0.04, detune: 15, decay: 0.7, sustain: 0.72, release: 0.45 } },
  { id: 'space-voice', name: 'Space Voice', category: 'Synth Pad', midiProgram: 91, archetype: 'choir', tone: { brightness: 1.0, attack: 0.3, detune: 18, sustain: 0.9, release: 0.8 } },
  { id: 'bowed-glass', name: 'Bowed Glass', category: 'Synth Pad', midiProgram: 92, archetype: 'pad', tone: { brightness: 1.35, attack: 0.35, detune: 10, sustain: 0.88, release: 0.9 } },
  { id: 'harmo-pad', name: 'Harmo Pad', category: 'Synth Pad', midiProgram: 92, archetype: 'pad', tone: { brightness: 1.2, attack: 0.28, detune: 14, sustain: 0.9, release: 0.75 } },
  { id: 'metal-pad', name: 'Metal Pad', category: 'Synth Pad', midiProgram: 93, archetype: 'pad', tone: { brightness: 1.65, attack: 0.22, detune: 22, sustain: 0.85, release: 0.7 } },
  { id: 'halo-pad', name: 'Halo Pad', category: 'Synth Pad', midiProgram: 94, archetype: 'pad', tone: { brightness: 1.25, attack: 0.4, detune: 12, sustain: 0.92, release: 0.95 } },
  { id: 'sweep-pad', name: 'Sweep Pad', category: 'Synth Pad', midiProgram: 95, archetype: 'pad', tone: { brightness: 1.75, attack: 0.45, detune: 18, sustain: 0.9, release: 0.85 } },

  // Synth FX
  { id: 'ice-rain', name: 'Ice Rain', category: 'Synth FX', midiProgram: 96, archetype: 'bell', tone: { brightness: 1.85, detune: 14, decay: 1.6, sustain: 0.3, release: 0.85 } },
  { id: 'soundtrack', name: 'Soundtrack', category: 'Synth Pad', midiProgram: 97, archetype: 'pad', tone: { brightness: 1.1, attack: 0.32, detune: 16, subLevel: 0.4, sustain: 0.9, release: 0.8 } },
  { id: 'crystal', name: 'Crystal', category: 'Synth FX', midiProgram: 98, archetype: 'bell', tone: { brightness: 2.0, detune: 8, decay: 1.5, sustain: 0.2, release: 0.75 } },
  { id: 'atmosphere', name: 'Atmosphere', category: 'Synth FX', midiProgram: 99, archetype: 'pad', tone: { brightness: 1.3, attack: 0.25, detune: 14, sustain: 0.8, release: 0.8 } },
  { id: 'brightness', name: 'Brightness', category: 'Synth FX', midiProgram: 100, archetype: 'pad', tone: { brightness: 2.1, attack: 0.06, detune: 16, sustain: 0.75, release: 0.65 } },
  { id: 'goblin', name: 'Goblin', category: 'Synth FX', midiProgram: 101, archetype: 'pad', tone: { brightness: 1.2, attack: 0.22, vibratoRate: 7.5, vibratoDepth: 32, detune: 20, sustain: 0.85, release: 0.7 } },
  { id: 'echo-drop', name: 'Echo Drop', category: 'Synth FX', midiProgram: 102, archetype: 'bell', tone: { brightness: 1.25, vibratoRate: 6.5, vibratoDepth: 14, decay: 1.8, sustain: 0.22, release: 0.9 } },
  { id: 'star-theme', name: 'Star Theme', category: 'Synth FX', midiProgram: 103, archetype: 'pad', tone: { brightness: 1.65, attack: 0.2, detune: 18, subLevel: 0.35, sustain: 0.88, release: 0.85 } },
  { id: 'sci-fi', name: 'Sci-Fi', category: 'Synth FX', midiProgram: 103, archetype: 'sfx', tone: { fxType: 'scifi' } },
  { id: 'starship', name: 'Starship', category: 'Synth FX', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'starship' } },

  // Ethnic
  { id: 'sitar', name: 'Sitar', category: 'Ethnic', midiProgram: 104, archetype: 'ethnic_pluck', tone: { brightness: 1.75, detune: 16, decay: 1.5, sustain: 0.14, release: 0.45 } },
  { id: 'banjo', name: 'Banjo', category: 'Ethnic', midiProgram: 105, archetype: 'ethnic_pluck', tone: { brightness: 1.6, decay: 0.55, sustain: 0.05, release: 0.18 } },
  { id: 'shamisen', name: 'Shamisen', category: 'Ethnic', midiProgram: 106, archetype: 'ethnic_pluck', tone: { brightness: 1.5, decay: 0.45, sustain: 0.04, release: 0.15 } },
  { id: 'koto', name: 'Koto', category: 'Ethnic', midiProgram: 107, archetype: 'ethnic_pluck', tone: { brightness: 1.45, decay: 1.1, sustain: 0.08, release: 0.3 } },
  { id: 'kalimba', name: 'Kalimba', category: 'Ethnic', midiProgram: 108, archetype: 'mallet', tone: { brightness: 1.05, decay: 0.75, sustain: 0.06, release: 0.25 } },
  { id: 'bagpipe', name: 'Bagpipe', category: 'Ethnic', midiProgram: 109, archetype: 'ethnic_reed', tone: { brightness: 1.4, subLevel: 0.7, detune: 8, sustain: 0.95, release: 0.15 } },
  { id: 'fiddle', name: 'Fiddle', category: 'Ethnic', midiProgram: 110, archetype: 'strings', tone: { brightness: 1.4, attack: 0.04, vibratoRate: 5.8, vibratoDepth: 16, sustain: 0.82, release: 0.2 } },
  { id: 'shenai', name: 'Shenai', category: 'Ethnic', midiProgram: 111, archetype: 'ethnic_reed', tone: { brightness: 1.75, vibratoRate: 6.2, vibratoDepth: 22, sustain: 0.88, release: 0.2 } },

  // Percussive & Drums
  { id: 'agogo', name: 'Agogo', category: 'Percussive & Drums', midiProgram: 113, archetype: 'drum_single', tone: { percType: 'agogo' } },
  { id: 'steel-drums', name: 'Steel Drums', category: 'Percussive & Drums', midiProgram: 114, archetype: 'drum_single', tone: { percType: 'steeldrum' } },
  { id: 'woodblock', name: 'Woodblock', category: 'Percussive & Drums', midiProgram: 115, archetype: 'drum_single', tone: { percType: 'woodblock' } },
  { id: 'castanets', name: 'Castanets', category: 'Percussive & Drums', midiProgram: 115, archetype: 'drum_single', tone: { percType: 'castanets' } },
  { id: 'taiko', name: 'Taiko', category: 'Percussive & Drums', midiProgram: 116, archetype: 'drum_single', tone: { percType: 'taiko' } },
  { id: 'timpani', name: 'Timpani', category: 'Percussive & Drums', midiProgram: 47, archetype: 'drum_single', tone: { percType: 'timpani' } },
  { id: 'tom', name: 'Tom', category: 'Percussive & Drums', midiProgram: 117, archetype: 'drum_single', tone: { percType: 'tom' } },
  { id: '808-tom', name: '808 Tom', category: 'Percussive & Drums', midiProgram: 118, archetype: 'drum_single', tone: { percType: '808tom' } },
  { id: 'synth-drum', name: 'Synth Drum', category: 'Percussive & Drums', midiProgram: 118, archetype: 'drum_single', tone: { percType: 'synthdrum' } },
  { id: 'cowbell', name: 'Cowbell', category: 'Percussive & Drums', midiProgram: 113, archetype: 'drum_single', tone: { percType: 'cowbell' } },
  { id: 'rev-cymbal', name: 'Rev Cymbal', category: 'Percussive & Drums', midiProgram: 119, archetype: 'drum_single', tone: { percType: 'revcymbal' } },
  { id: 'drum-standard-kit', name: 'Drum Standard Kit', category: 'Percussive & Drums', midiProgram: 0, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'standard' } },
  { id: 'drum-room-kit', name: 'Drum Room Kit', category: 'Percussive & Drums', midiProgram: 8, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'room' } },
  { id: 'drum-power-kit', name: 'Drum Power Kit', category: 'Percussive & Drums', midiProgram: 16, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'power' } },
  { id: 'drum-electronic-kit', name: 'Drum Electronic Kit', category: 'Percussive & Drums', midiProgram: 24, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'electronic' } },
  { id: 'drum-analog-kit', name: 'Drum Analog Kit', category: 'Percussive & Drums', midiProgram: 25, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'analog' } },
  { id: 'drum-jazz-kit', name: 'Drum Jazz Kit', category: 'Percussive & Drums', midiProgram: 32, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'jazz' } },
  { id: 'drum-brush-kit', name: 'Drum Brush Kit', category: 'Percussive & Drums', midiProgram: 40, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'brush' } },
  { id: 'drum-orchestra-kit', name: 'Drum Orchestra Kit', category: 'Percussive & Drums', midiProgram: 48, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'orchestra' } },
  { id: 'sfx-kit', name: 'SFX Kit', category: 'Percussive & Drums', midiProgram: 56, isDrumKit: true, archetype: 'drum_kit', tone: { drumStyle: 'sfx' } },

  // Sound Effects
  { id: 'breath-noise', name: 'Breath NoisE', category: 'Sound Effects', midiProgram: 121, archetype: 'sfx', tone: { fxType: 'breath' } },
  { id: 'seashore', name: 'Seashore', category: 'Sound Effects', midiProgram: 122, archetype: 'sfx', tone: { fxType: 'seashore' } },
  { id: 'rain', name: 'Rain', category: 'Sound Effects', midiProgram: 122, archetype: 'sfx', tone: { fxType: 'rain' } },
  { id: 'thunder', name: 'Thunder', category: 'Sound Effects', midiProgram: 122, archetype: 'sfx', tone: { fxType: 'thunder' } },
  { id: 'wind', name: 'Wind', category: 'Sound Effects', midiProgram: 122, archetype: 'sfx', tone: { fxType: 'wind' } },
  { id: 'bird-1', name: 'Bird 1', category: 'Sound Effects', midiProgram: 123, archetype: 'sfx', tone: { fxType: 'bird' } },
  { id: 'telephone', name: 'Telephone', category: 'Sound Effects', midiProgram: 124, archetype: 'sfx', tone: { fxType: 'telephone' } },
  { id: 'door', name: 'Door', category: 'Sound Effects', midiProgram: 124, archetype: 'sfx', tone: { fxType: 'door' } },
  { id: 'doorcreaking', name: 'DoorCreaking', category: 'Sound Effects', midiProgram: 124, archetype: 'sfx', tone: { fxType: 'doorcreaking' } },
  { id: 'helicopter', name: 'Helicopter', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'helicopter' } },
  { id: 'car-engine', name: 'Car-Engine', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'carengine' } },
  { id: 'car-pass', name: 'Car-Pass', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'carpass' } },
  { id: 'car-stop', name: 'Car-Stop', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'carstop' } },
  { id: 'car-crash', name: 'Car-Crash', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'carcrash' } },
  { id: 'jetplane', name: 'Jetplane', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'jetplane' } },
  { id: 'train', name: 'Train', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'train' } },
  { id: 'siren', name: 'Siren', category: 'Sound Effects', midiProgram: 125, archetype: 'sfx', tone: { fxType: 'siren' } },
  { id: 'applause', name: 'Applause', category: 'Sound Effects', midiProgram: 126, archetype: 'sfx', tone: { fxType: 'applause' } },
  { id: 'footsteps', name: 'Footsteps', category: 'Sound Effects', midiProgram: 126, archetype: 'sfx', tone: { fxType: 'footsteps' } },
  { id: 'heart-beat', name: 'Heart Beat', category: 'Sound Effects', midiProgram: 126, archetype: 'sfx', tone: { fxType: 'heartbeat' } },
  { id: 'burst-noise', name: 'Burst Noise', category: 'Sound Effects', midiProgram: 127, archetype: 'sfx', tone: { fxType: 'burst' } },
  { id: 'gunshot', name: 'Gunshot', category: 'Sound Effects', midiProgram: 127, archetype: 'sfx', tone: { fxType: 'gunshot' } },
  { id: 'explosion', name: 'Explosion', category: 'Sound Effects', midiProgram: 127, archetype: 'sfx', tone: { fxType: 'explosion' } },
];

export const INSTRUMENTS_SORTED = [...INSTRUMENTS].sort((a, b) =>
  a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
);

export function getInstrumentById(id: string): InstrumentDefinition {
  return INSTRUMENTS.find((item) => item.id === id) ?? INSTRUMENTS[5]; // Acoustic Piano default
}
