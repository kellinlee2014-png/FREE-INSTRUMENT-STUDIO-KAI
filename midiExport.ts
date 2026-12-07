export interface RecordedNoteEvent {
  id: string;
  midi: number;
  velocity: number; // 1 - 127
  startMs: number;
  durationMs: number;
  program: number;
  isDrumKit?: boolean;
  instrumentName: string;
}

export interface MidiExportOptions {
  bpm: number;
  trackName: string;
  notes: readonly RecordedNoteEvent[];
  ticksPerQuarter?: number;
}

/**
 * Encodes a non-negative integer into MIDI Variable-Length Quantity (VLQ) bytes.
 */
export function encodeVlq(value: number): number[] {
  const clamped = Math.max(0, Math.floor(value));
  let buffer = clamped & 0x7f;
  const bytes: number[] = [];
  let v = clamped >> 7;
  while (v > 0) {
    buffer = (buffer << 8) | ((v & 0x7f) | 0x80);
    v >>= 7;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) {
      buffer >>= 8;
    } else {
      break;
    }
  }
  return bytes;
}

function writeUint16BE(arr: number[], value: number): void {
  arr.push((value >> 8) & 0xff, value & 0xff);
}

function writeUint32BE(arr: number[], value: number): void {
  arr.push(
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff
  );
}

interface RawMidiEvent {
  tick: number;
  order: number; // tie-breaker: program change (0) -> note off (1) -> note on (2)
  bytes: number[];
}

/**
 * Encodes recorded piano notes into a valid Standard MIDI File (SMF Type 0) Uint8Array.
 */
export function encodeMidiFile(options: MidiExportOptions): Uint8Array {
  const bpm = Math.max(20, Math.min(300, Math.round(options.bpm || 120)));
  const ppq = options.ticksPerQuarter ?? 480;
  const microsPerQuarter = Math.round(60_000_000 / bpm);
  const msToTicks = (ms: number): number =>
    Math.max(0, Math.round((ms / 1000) * (bpm / 60) * ppq));

  const trackEvents: RawMidiEvent[] = [];

  // Track Name meta event (FF 03 len text)
  const cleanName = (options.trackName || 'Keystone 61 Recording').slice(0, 64);
  const nameBytes = Array.from(new TextEncoder().encode(cleanName));
  trackEvents.push({
    tick: 0,
    order: 0,
    bytes: [0xff, 0x03, ...encodeVlq(nameBytes.length), ...nameBytes],
  });

  // Tempo meta event (FF 51 03 tt tt tt)
  trackEvents.push({
    tick: 0,
    order: 0,
    bytes: [
      0xff,
      0x51,
      0x03,
      (microsPerQuarter >> 16) & 0xff,
      (microsPerQuarter >> 8) & 0xff,
      microsPerQuarter & 0xff,
    ],
  });

  // Time signature 4/4 (FF 58 04 04 02 18 08)
  trackEvents.push({
    tick: 0,
    order: 0,
    bytes: [0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08],
  });

  // Track active program per channel so program changes are emitted only when changing
  const channelPrograms = new Map<number, number>();

  for (const note of options.notes) {
    const channel = note.isDrumKit ? 9 : 0; // MIDI channel 10 (0-indexed 9) for drum kits
    const program = Math.max(0, Math.min(127, Math.floor(note.program)));
    const startTick = msToTicks(note.startMs);
    const durTicks = Math.max(12, msToTicks(Math.max(30, note.durationMs)));
    const midiNote = Math.max(0, Math.min(127, Math.floor(note.midi)));
    const velocity = Math.max(1, Math.min(127, Math.floor(note.velocity)));

    if (channelPrograms.get(channel) !== program) {
      channelPrograms.set(channel, program);
      trackEvents.push({
        tick: startTick,
        order: 0,
        bytes: [0xc0 | channel, program],
      });
    }

    trackEvents.push({
      tick: startTick,
      order: 2,
      bytes: [0x90 | channel, midiNote, velocity],
    });

    trackEvents.push({
      tick: startTick + durTicks,
      order: 1,
      bytes: [0x80 | channel, midiNote, 0x00],
    });
  }

  trackEvents.sort((a, b) => a.tick - b.tick || a.order - b.order);

  const trackData: number[] = [];
  let prevTick = 0;
  for (const ev of trackEvents) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = ev.tick;
    trackData.push(...encodeVlq(delta), ...ev.bytes);
  }

  // End of Track meta event (00 FF 2F 00)
  trackData.push(0x00, 0xff, 0x2f, 0x00);

  const fileBytes: number[] = [];
  // MThd header chunk
  fileBytes.push(0x4d, 0x54, 0x68, 0x64); // "MThd"
  writeUint32BE(fileBytes, 6); // header length = 6
  writeUint16BE(fileBytes, 0); // format 0
  writeUint16BE(fileBytes, 1); // 1 track
  writeUint16BE(fileBytes, ppq); // division (ticks per quarter note)

  // MTrk chunk
  fileBytes.push(0x4d, 0x54, 0x72, 0x6b); // "MTrk"
  writeUint32BE(fileBytes, trackData.length);
  fileBytes.push(...trackData);

  return new Uint8Array(fileBytes);
}
