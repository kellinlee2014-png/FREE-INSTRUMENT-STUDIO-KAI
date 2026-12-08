import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTRUMENTS } from '../data/instruments';
import {
  MIN_MIDI,
  MAX_MIDI,
  TOTAL_KEYS,
  PIANO_KEYS,
  WHITE_KEY_COUNT,
  getMidiToKeyLabelMap,
  resolveKeyToMidi,
  getFull61BindingForMidi,
} from './keyboardMap';
import { encodeVlq, encodeMidiFile } from './midiExport';

const EXPECTED_USER_INSTRUMENTS = [
  '12-String Guitar',
  '5th Saw Wave',
  '808 Tom',
  'Accordion 1',
  'Acoustic Bass 1',
  'Acoustic Piano',
  'Agogo',
  'Alto Sax',
  'Applause',
  'Atmosphere',
  'Bagpipe',
  'Bandoneon',
  'Banjo',
  'Baritone Sax',
  'Bass _ Lead',
  'Bassoon',
  'Bird 1',
  'Bottle Blow',
  'Bowed Glass',
  'Brass Section 1',
  'Breath NoisE',
  'Brightness',
  'Burst Noise',
  'Car-Crash',
  'Car-Engine',
  'Car-Pass',
  'Car-Stop',
  'Carillon',
  'Castanets',
  'Celeste',
  'Cello',
  'Charang',
  'Chiffer Lead',
  'Choir Aahs',
  'Church Bell',
  'Church Org.1',
  'Clarinet 1',
  'Clavi',
  'Contrabass',
  'Coupled Hps.',
  'Cowbell',
  'Crystal',
  'Detuned EP 1',
  'Detuned Or.1',
  'Distortion Guitar',
  'Distortion Wah',
  'Doctor Solo',
  'Door',
  'DoorCreaking',
  'Drum Analog Kit',
  'Drum Brush Kit',
  'Drum Electronic Kit',
  'Drum Jazz Kit',
  'Drum Orchestra Kit',
  'Drum Power Kit',
  'Drum Room Kit',
  'Drum Standard Kit',
  'Dulcimer',
  'Echo Drop',
  'Electric 60s Guitar',
  'Electric Chorus Guitar',
  'Electric Doubled Guitar',
  'Electric Finger Bass',
  'Electric Funk Guitar',
  'Electric Grand Piano',
  'Electric Guitar Clean',
  'Electric Muted Guitar',
  'Electric Piano 1',
  'Electric Pick Bass',
  'English Horn',
  'Explosion',
  'Fantasia',
  'Feedback Guitar',
  'Fiddle',
  'Flute',
  'Footsteps',
  'French Horns',
  'Fretless Bass',
  'Glockenspiel',
  'Goblin',
  'Guitar Cut Noise',
  'Guitar Fret Noise',
  'Guitar Harmonics',
  'Gunshot',
  'Halo Pad',
  'Harmo Pad',
  'Harmonica',
  'Harp',
  'Harpsichord',
  'Hawaiian Guitar',
  'Heart Beat',
  'Helicopter',
  'Honky Tonk Piano',
  'Ice Rain',
  'Jazz Guitar',
  'Jetplane',
  'Kalimba',
  'Koto',
  'Marimba',
  'Metal Pad',
  'Music Box',
  'Muted Trumpet',
  'Nylon Guitar',
  'Oboe',
  'Ocarina',
  'Orch Horns',
  'Orchestra',
  'Orchestra Hit 1',
  'Organ 1',
  'Overdriven Guitar',
  'Pan Flute',
  'Piano Bright',
  'Piano Dark',
  'Piano Wide',
  'Piccolo',
  'Pizzcato Strings',
  'Polysynth',
  'Rain',
  'Recorder',
  'Reed Organ',
  'Rev Cymbal',
  'Royal',
  'Rubber Bass',
  'Saw',
  'Sax 1',
  'Sci-Fi',
  'Seashore',
  'Sforzsando',
  'SFX Kit',
  'Shakuhachi',
  'Shamisen',
  'Shenai',
  'Sine Wave',
  'Siren',
  'Sitar',
  'Slap Bass 1',
  'Solo Vox',
  'Soprano Sax',
  'Soundtrack',
  'Space Voice',
  'Square',
  'Star Theme',
  'Starship',
  'Steel Drums',
  'Steel Guitar',
  'Strings 1',
  'Sweep Pad',
  'Syn Calliope',
  'Syn Mallet',
  'Synth Bass 1',
  'Synth Brass 1',
  'Synth Drum',
  'Synth Strings 1',
  'Synth Voice',
  'SynthBass 101',
  'Taiko',
  'Telephone',
  'Tenor Sax',
  'Thunder',
  'Timpani',
  'Tinke Bell',
  'Tom',
  'Train',
  'Tremolo Strings',
  'Trombone',
  'Trumpet',
  'Tuba',
  'Tubular Bells',
  'Tutti',
  'Vibraphone',
  'Viola',
  'Violin',
  'Voice Oohs',
  'Warm Pad',
  'Whistle',
  'Wide Marimba',
  'Wind',
  'Woodblock',
  'Xylophone',
];

test('all 179 requested instruments exist with exact names and valid MIDI programs', () => {
  assert.equal(INSTRUMENTS.length, 179);
  const actualNames = new Set(INSTRUMENTS.map((i) => i.name));
  assert.equal(actualNames.size, 179);
  for (const expected of EXPECTED_USER_INSTRUMENTS) {
    assert.ok(actualNames.has(expected), `Missing instrument: ${expected}`);
  }
  for (const inst of INSTRUMENTS) {
    assert.ok(inst.midiProgram >= 0 && inst.midiProgram <= 127, `Invalid GM program for ${inst.name}`);
  }
});

test('piano keyboard spans strictly C2 to C7 (61 keys, 36 white, 25 black)', () => {
  assert.equal(MIN_MIDI, 36);
  assert.equal(MAX_MIDI, 96);
  assert.equal(TOTAL_KEYS, 61);
  assert.equal(PIANO_KEYS.length, 61);
  assert.equal(PIANO_KEYS[0].noteName, 'C2');
  assert.equal(PIANO_KEYS[60].noteName, 'C7');
  assert.equal(WHITE_KEY_COUNT, 36);
  assert.equal(PIANO_KEYS.filter((k) => k.isBlack).length, 25);
});

test('full61 keyboard map assigns a unique conflict-free keystroke to every note C2 to C7', () => {
  const labels = getMidiToKeyLabelMap('full61', 3);
  assert.equal(labels.size, 61);
  const seenCombos = new Set<string>();
  const seenLabels = new Set<string>();

  for (let midi = MIN_MIDI; midi <= MAX_MIDI; midi++) {
    const binding = getFull61BindingForMidi(midi);
    assert.ok(binding, `Missing full61 binding for MIDI ${midi}`);
    const combo = `${binding.shift ? 'S+' : ''}${binding.code}`;
    assert.ok(!seenCombos.has(combo), `Duplicate key combo ${combo}`);
    assert.ok(!seenLabels.has(binding.label), `Duplicate key label ${binding.label}`);
    seenCombos.add(combo);
    seenLabels.add(binding.label);
    assert.equal(resolveKeyToMidi(binding.code, binding.shift, 'full61', 3), midi);
  }
});

test('MIDI VLQ and SMF Type 0 binary export produce valid MIDI header, track, and End-Of-Track', () => {
  assert.deepEqual(encodeVlq(0), [0x00]);
  assert.deepEqual(encodeVlq(127), [0x7f]);
  assert.deepEqual(encodeVlq(128), [0x81, 0x00]);
  assert.deepEqual(encodeVlq(16383), [0xff, 0x7f]);

  const bytes = encodeMidiFile({
    bpm: 120,
    trackName: 'Test Take',
    notes: [
      { id: '1', midi: 60, velocity: 100, startMs: 0, durationMs: 500, program: 0, instrumentName: 'Acoustic Piano' },
      { id: '2', midi: 36, velocity: 110, startMs: 500, durationMs: 250, program: 0, isDrumKit: true, instrumentName: 'Drum Standard Kit' },
    ],
  });

  // Check MThd magic header
  assert.equal(String.fromCharCode(...bytes.slice(0, 4)), 'MThd');
  // Header length = 6
  assert.equal(bytes[7], 6);
  // MTrk magic header at byte 14
  assert.equal(String.fromCharCode(...bytes.slice(14, 18)), 'MTrk');
  // Track chunk length matches remaining bytes
  const trackLen =
    (bytes[18] << 24) | (bytes[19] << 16) | (bytes[20] << 8) | bytes[21];
  assert.equal(trackLen, bytes.length - 22);
  // Ends with End-of-Track (FF 2F 00)
  assert.deepEqual(Array.from(bytes.slice(-3)), [0xff, 0x2f, 0x00]);
  // Contains Drum Channel 10 Note On (0x99) and Melodic Channel 1 Note On (0x90)
  assert.ok(bytes.includes(0x90));
  assert.ok(bytes.includes(0x99));
});
