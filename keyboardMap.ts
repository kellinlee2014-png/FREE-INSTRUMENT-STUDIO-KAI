export const MIN_MIDI = 36; // C2
export const MAX_MIDI = 96; // C7
export const TOTAL_KEYS = MAX_MIDI - MIN_MIDI + 1; // 61 keys

export type KeyMapMode = 'full61' | 'daw2Octave';

export interface PianoKeyInfo {
  midi: number;
  noteName: string; // e.g., "C4", "C#4"
  pitchClass: string; // e.g., "C", "C#"
  octave: number;
  isBlack: boolean;
  frequency: number;
  whiteIndex: number; // 0..35 for white keys, or preceding white key index for black keys
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const pitchClass = NOTE_NAMES[midi % 12];
  return `${pitchClass}${octave}`;
}

export const PIANO_KEYS: readonly PianoKeyInfo[] = (() => {
  const keys: PianoKeyInfo[] = [];
  let whiteCount = 0;
  for (let midi = MIN_MIDI; midi <= MAX_MIDI; midi++) {
    const semitone = midi % 12;
    const isBlack = BLACK_SEMITONES.has(semitone);
    const octave = Math.floor(midi / 12) - 1;
    const pitchClass = NOTE_NAMES[semitone];
    const whiteIndex = isBlack ? whiteCount - 1 : whiteCount;
    keys.push({
      midi,
      noteName: `${pitchClass}${octave}`,
      pitchClass,
      octave,
      isBlack,
      frequency: midiToFrequency(midi),
      whiteIndex,
    });
    if (!isBlack) {
      whiteCount++;
    }
  }
  return keys;
})();

export const WHITE_KEY_COUNT = PIANO_KEYS.filter((k) => !k.isBlack).length; // 36

export interface KeyBinding {
  code: string;
  shift: boolean;
  label: string;
}

/**
 * Full 61-Key Mapping (C2 to C7):
 * Every single note from C2 (MIDI 36) to C7 (MIDI 96) has a unique, dedicated keystroke.
 * Rows ascend bottom-to-top on a standard QWERTY keyboard:
 * - Z../ (10): C2 - A2
 * - A..' (11): A#2 - G#3
 * - Q..\ (13): A3 - A4
 * - `..= (13): A#4 - A#5
 * - Shift+Z../ (10): B5 - G#6
 * - Shift+A..F (4): A6 - C7
 */
const FULL_61_BINDINGS: readonly KeyBinding[] = [
  // C2 .. A2 (10)
  { code: 'KeyZ', shift: false, label: 'Z' },
  { code: 'KeyX', shift: false, label: 'X' },
  { code: 'KeyC', shift: false, label: 'C' },
  { code: 'KeyV', shift: false, label: 'V' },
  { code: 'KeyB', shift: false, label: 'B' },
  { code: 'KeyN', shift: false, label: 'N' },
  { code: 'KeyM', shift: false, label: 'M' },
  { code: 'Comma', shift: false, label: ',' },
  { code: 'Period', shift: false, label: '.' },
  { code: 'Slash', shift: false, label: '/' },

  // A#2 .. G#3 (11)
  { code: 'KeyA', shift: false, label: 'A' },
  { code: 'KeyS', shift: false, label: 'S' },
  { code: 'KeyD', shift: false, label: 'D' },
  { code: 'KeyF', shift: false, label: 'F' },
  { code: 'KeyG', shift: false, label: 'G' },
  { code: 'KeyH', shift: false, label: 'H' },
  { code: 'KeyJ', shift: false, label: 'J' },
  { code: 'KeyK', shift: false, label: 'K' },
  { code: 'KeyL', shift: false, label: 'L' },
  { code: 'Semicolon', shift: false, label: ';' },
  { code: 'Quote', shift: false, label: "'" },

  // A3 .. A4 (13)
  { code: 'KeyQ', shift: false, label: 'Q' },
  { code: 'KeyW', shift: false, label: 'W' },
  { code: 'KeyE', shift: false, label: 'E' },
  { code: 'KeyR', shift: false, label: 'R' },
  { code: 'KeyT', shift: false, label: 'T' },
  { code: 'KeyY', shift: false, label: 'Y' },
  { code: 'KeyU', shift: false, label: 'U' },
  { code: 'KeyI', shift: false, label: 'I' },
  { code: 'KeyO', shift: false, label: 'O' },
  { code: 'KeyP', shift: false, label: 'P' },
  { code: 'BracketLeft', shift: false, label: '[' },
  { code: 'BracketRight', shift: false, label: ']' },
  { code: 'Backslash', shift: false, label: '\\' },

  // A#4 .. A#5 (13)
  { code: 'Backquote', shift: false, label: '`' },
  { code: 'Digit1', shift: false, label: '1' },
  { code: 'Digit2', shift: false, label: '2' },
  { code: 'Digit3', shift: false, label: '3' },
  { code: 'Digit4', shift: false, label: '4' },
  { code: 'Digit5', shift: false, label: '5' },
  { code: 'Digit6', shift: false, label: '6' },
  { code: 'Digit7', shift: false, label: '7' },
  { code: 'Digit8', shift: false, label: '8' },
  { code: 'Digit9', shift: false, label: '9' },
  { code: 'Digit0', shift: false, label: '0' },
  { code: 'Minus', shift: false, label: '-' },
  { code: 'Equal', shift: false, label: '=' },

  // B5 .. G#6 (10)
  { code: 'KeyZ', shift: true, label: '⇧Z' },
  { code: 'KeyX', shift: true, label: '⇧X' },
  { code: 'KeyC', shift: true, label: '⇧C' },
  { code: 'KeyV', shift: true, label: '⇧V' },
  { code: 'KeyB', shift: true, label: '⇧B' },
  { code: 'KeyN', shift: true, label: '⇧N' },
  { code: 'KeyM', shift: true, label: '⇧M' },
  { code: 'Comma', shift: true, label: '⇧,' },
  { code: 'Period', shift: true, label: '⇧.' },
  { code: 'Slash', shift: true, label: '⇧/' },

  // A6 .. C7 (4)
  { code: 'KeyA', shift: true, label: '⇧A' },
  { code: 'KeyS', shift: true, label: '⇧S' },
  { code: 'KeyD', shift: true, label: '⇧D' },
  { code: 'KeyF', shift: true, label: '⇧F' },
];

const DAW_LOWER_LAYOUT: ReadonlyArray<{ offset: number; code: string; label: string }> = [
  { offset: 0, code: 'KeyZ', label: 'Z' },
  { offset: 1, code: 'KeyS', label: 'S' },
  { offset: 2, code: 'KeyX', label: 'X' },
  { offset: 3, code: 'KeyD', label: 'D' },
  { offset: 4, code: 'KeyC', label: 'C' },
  { offset: 5, code: 'KeyV', label: 'V' },
  { offset: 6, code: 'KeyG', label: 'G' },
  { offset: 7, code: 'KeyB', label: 'B' },
  { offset: 8, code: 'KeyH', label: 'H' },
  { offset: 9, code: 'KeyN', label: 'N' },
  { offset: 10, code: 'KeyJ', label: 'J' },
  { offset: 11, code: 'KeyM', label: 'M' },
];

const DAW_UPPER_LAYOUT: ReadonlyArray<{ offset: number; code: string; label: string }> = [
  { offset: 12, code: 'KeyQ', label: 'Q' },
  { offset: 13, code: 'Digit2', label: '2' },
  { offset: 14, code: 'KeyW', label: 'W' },
  { offset: 15, code: 'Digit3', label: '3' },
  { offset: 16, code: 'KeyE', label: 'E' },
  { offset: 17, code: 'KeyR', label: 'R' },
  { offset: 18, code: 'Digit5', label: '5' },
  { offset: 19, code: 'KeyT', label: 'T' },
  { offset: 20, code: 'Digit6', label: '6' },
  { offset: 21, code: 'KeyY', label: 'Y' },
  { offset: 22, code: 'Digit7', label: '7' },
  { offset: 23, code: 'KeyU', label: 'U' },
  { offset: 24, code: 'KeyI', label: 'I' },
  { offset: 25, code: 'Digit9', label: '9' },
  { offset: 26, code: 'KeyO', label: 'O' },
  { offset: 27, code: 'Digit0', label: '0' },
  { offset: 28, code: 'KeyP', label: 'P' },
  { offset: 29, code: 'BracketLeft', label: '[' },
  { offset: 30, code: 'Equal', label: '=' },
  { offset: 31, code: 'BracketRight', label: ']' },
];

export function getMidiToKeyLabelMap(mode: KeyMapMode, dawBaseOctave: number): Map<number, string> {
  const map = new Map<number, string>();
  if (mode === 'full61') {
    for (let i = 0; i < FULL_61_BINDINGS.length; i++) {
      map.set(MIN_MIDI + i, FULL_61_BINDINGS[i].label);
    }
    return map;
  }

  const baseMidi = (dawBaseOctave + 1) * 12; // e.g. octave 3 => MIDI 48 (C3)
  for (const item of [...DAW_LOWER_LAYOUT, ...DAW_UPPER_LAYOUT]) {
    const midi = baseMidi + item.offset;
    if (midi >= MIN_MIDI && midi <= MAX_MIDI) {
      map.set(midi, item.label);
    }
  }
  return map;
}

export function resolveKeyToMidi(
  code: string,
  shiftKey: boolean,
  mode: KeyMapMode,
  dawBaseOctave: number
): number | null {
  if (mode === 'full61') {
    const idx = FULL_61_BINDINGS.findIndex((b) => b.code === code && b.shift === shiftKey);
    return idx >= 0 ? MIN_MIDI + idx : null;
  }

  const baseMidi = (dawBaseOctave + 1) * 12;
  const match = [...DAW_LOWER_LAYOUT, ...DAW_UPPER_LAYOUT].find((item) => item.code === code);
  if (!match) return null;
  const midi = baseMidi + match.offset;
  return midi >= MIN_MIDI && midi <= MAX_MIDI ? midi : null;
}

export function getFull61BindingForMidi(midi: number): KeyBinding | null {
  const idx = midi - MIN_MIDI;
  if (idx < 0 || idx >= FULL_61_BINDINGS.length) return null;
  return FULL_61_BINDINGS[idx];
}
