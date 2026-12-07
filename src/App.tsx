import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INSTRUMENTS,
  INSTRUMENTS_SORTED,
  InstrumentDefinition,
  getInstrumentById,
} from './data/instruments';
import {
  KeyMapMode,
  getMidiToKeyLabelMap,
  resolveKeyToMidi,
} from './utils/keyboardMap';
import { RecordedNoteEvent, encodeMidiFile } from './utils/midiExport';
import { synthEngine } from './audio/synthEngine';
import { TopBar, WorkspaceSection } from './components/TopBar';
import { StudioControlStrip } from './components/StudioControlStrip';
import { InstrumentPicker } from './components/InstrumentPicker';
import { PianoKeyboard } from './components/PianoKeyboard';
import { MidiRecorderBar } from './components/MidiRecorderBar';
import { KeyGuidePanel } from './components/KeyGuidePanel';

interface OpenRecordedNote {
  id: string;
  midi: number;
  startMs: number;
  program: number;
  isDrumKit?: boolean;
  instrumentName: string;
}

export default function App() {
  const [selectedInstrument, setSelectedInstrument] = useState<InstrumentDefinition>(() =>
    getInstrumentById('acoustic-piano')
  );
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('keyboard');
  const [isInstrumentPickerOpen, setIsInstrumentPickerOpen] = useState(false);

  const [activeNotes, setActiveNotes] = useState<Set<number>>(() => new Set());
  const [keyMapMode, setKeyMapMode] = useState<KeyMapMode>('full61');
  const [dawBaseOctave, setDawBaseOctave] = useState(3);
  const [sustain, setSustain] = useState(false);
  const [showKeyBindings, setShowKeyBindings] = useState(true);
  const [showAllNoteNames, setShowAllNoteNames] = useState(false);
  const [volume, setVolume] = useState(0.78);
  const [reverb, setReverb] = useState(0.22);

  // Recording & Playback
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [recordedNotes, setRecordedNotes] = useState<RecordedNoteEvent[]>([]);
  const [recordingElapsedMs, setRecordingElapsedMs] = useState(0);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const recordStartTimeRef = useRef<number>(0);
  const openRecordedNotesRef = useRef<Map<number, OpenRecordedNote>>(new Map());
  const heldKeyCodeToMidiRef = useRef<Map<string, number>>(new Map());
  const playbackTimersRef = useRef<number[]>([]);

  const selectedInstrumentRef = useRef(selectedInstrument);
  selectedInstrumentRef.current = selectedInstrument;

  const isRecordingRef = useRef(isRecording);
  isRecordingRef.current = isRecording;

  const keyLabels = useMemo(
    () => getMidiToKeyLabelMap(keyMapMode, dawBaseOctave),
    [keyMapMode, dawBaseOctave]
  );

  // Sync audio parameters
  useEffect(() => {
    synthEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    synthEngine.setReverb(reverb);
  }, [reverb]);

  useEffect(() => {
    synthEngine.setSustain(sustain);
  }, [sustain]);

  // Live recording timer
  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setRecordingElapsedMs(performance.now() - recordStartTimeRef.current);
    }, 100);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  const handleNoteOn = useCallback((midi: number, velocity = 104) => {
    const inst = selectedInstrumentRef.current;
    synthEngine.noteOn(midi, inst, velocity);
    setActiveNotes((prev) => {
      if (prev.has(midi)) return prev;
      const next = new Set(prev);
      next.add(midi);
      return next;
    });

    if (isRecordingRef.current) {
      const nowMs = Math.max(0, performance.now() - recordStartTimeRef.current);
      // Close any existing open note on same MIDI pitch
      const prevOpen = openRecordedNotesRef.current.get(midi);
      if (prevOpen) {
        const dur = Math.max(40, nowMs - prevOpen.startMs);
        setRecordedNotes((list) => [
          ...list,
          {
            id: prevOpen.id,
            midi: prevOpen.midi,
            velocity,
            startMs: prevOpen.startMs,
            durationMs: dur,
            program: prevOpen.program,
            isDrumKit: prevOpen.isDrumKit,
            instrumentName: prevOpen.instrumentName,
          },
        ]);
      }
      openRecordedNotesRef.current.set(midi, {
        id: `${Date.now()}-${midi}-${Math.random().toString(36).slice(2, 7)}`,
        midi,
        startMs: nowMs,
        program: inst.midiProgram,
        isDrumKit: inst.isDrumKit,
        instrumentName: inst.name,
      });
    }
  }, []);

  const handleNoteOff = useCallback((midi: number) => {
    synthEngine.noteOff(midi);
    setActiveNotes((prev) => {
      if (!prev.has(midi)) return prev;
      const next = new Set(prev);
      next.delete(midi);
      return next;
    });

    if (isRecordingRef.current) {
      const open = openRecordedNotesRef.current.get(midi);
      if (open) {
        openRecordedNotesRef.current.delete(midi);
        const nowMs = Math.max(0, performance.now() - recordStartTimeRef.current);
        const durationMs = Math.max(60, nowMs - open.startMs);
        setRecordedNotes((list) => [
          ...list,
          {
            id: open.id,
            midi: open.midi,
            velocity: 100,
            startMs: open.startMs,
            durationMs,
            program: open.program,
            isDrumKit: open.isDrumKit,
            instrumentName: open.instrumentName,
          },
        ]);
      }
    }
  }, []);

  // Computer keyboard bindings (all 61 notes C2-C7 or DAW 2-Octave)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape' && isInstrumentPickerOpen) {
        setIsInstrumentPickerOpen(false);
        setActiveSection('keyboard');
        return;
      }

      if (keyMapMode === 'daw2Octave') {
        if (e.code === 'ArrowLeft') {
          e.preventDefault();
          setDawBaseOctave((o) => Math.max(2, o - 1));
          return;
        }
        if (e.code === 'ArrowRight') {
          e.preventDefault();
          setDawBaseOctave((o) => Math.min(5, o + 1));
          return;
        }
      }

      if (e.repeat) return;
      if (heldKeyCodeToMidiRef.current.has(e.code)) return;

      const midi = resolveKeyToMidi(e.code, e.shiftKey, keyMapMode, dawBaseOctave);
      if (midi === null) return;

      e.preventDefault();
      heldKeyCodeToMidiRef.current.set(e.code, midi);
      handleNoteOn(midi, 108);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const midi = heldKeyCodeToMidiRef.current.get(e.code);
      if (midi !== undefined) {
        heldKeyCodeToMidiRef.current.delete(e.code);
        handleNoteOff(midi);
      }
    };

    const onWindowBlur = () => {
      for (const midi of heldKeyCodeToMidiRef.current.values()) {
        handleNoteOff(midi);
      }
      heldKeyCodeToMidiRef.current.clear();
      synthEngine.panic();
      setActiveNotes(new Set());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [keyMapMode, dawBaseOctave, isInstrumentPickerOpen, handleNoteOn, handleNoteOff]);

  const stopPlayback = useCallback(() => {
    for (const t of playbackTimersRef.current) {
      window.clearTimeout(t);
    }
    playbackTimersRef.current = [];
    setIsPlayingBack(false);
    synthEngine.panic();
    setActiveNotes(new Set());
  }, []);

  const handleToggleRecord = () => {
    if (isPlayingBack) stopPlayback();
    setExportStatus(null);

    if (isRecording) {
      // Finalize any still-held notes
      const endMs = Math.max(0, performance.now() - recordStartTimeRef.current);
      const flushed: RecordedNoteEvent[] = [];
      for (const open of openRecordedNotesRef.current.values()) {
        flushed.push({
          id: open.id,
          midi: open.midi,
          velocity: 100,
          startMs: open.startMs,
          durationMs: Math.max(80, endMs - open.startMs),
          program: open.program,
          isDrumKit: open.isDrumKit,
          instrumentName: open.instrumentName,
        });
      }
      openRecordedNotesRef.current.clear();
      if (flushed.length > 0) {
        setRecordedNotes((prev) => [...prev, ...flushed]);
      }
      setIsRecording(false);
    } else {
      openRecordedNotesRef.current.clear();
      recordStartTimeRef.current = performance.now();
      setRecordingElapsedMs(0);
      setIsRecording(true);
    }
  };

  const handleTogglePlayback = () => {
    if (isPlayingBack) {
      stopPlayback();
      return;
    }
    if (recordedNotes.length === 0) return;

    setIsPlayingBack(true);
    const timers: number[] = [];
    let maxEnd = 0;

    for (const note of recordedNotes) {
      maxEnd = Math.max(maxEnd, note.startMs + note.durationMs);
      const onTimer = window.setTimeout(() => {
        const inst =
          INSTRUMENTS.find((i) => i.name === note.instrumentName) ??
          selectedInstrumentRef.current;
        synthEngine.noteOn(note.midi, inst, note.velocity);
        setActiveNotes((prev) => {
          const next = new Set(prev);
          next.add(note.midi);
          return next;
        });
      }, note.startMs);

      const offTimer = window.setTimeout(() => {
        synthEngine.noteOff(note.midi);
        setActiveNotes((prev) => {
          const next = new Set(prev);
          next.delete(note.midi);
          return next;
        });
      }, note.startMs + note.durationMs);

      timers.push(onTimer, offTimer);
    }

    const doneTimer = window.setTimeout(() => {
      setIsPlayingBack(false);
      playbackTimersRef.current = [];
    }, maxEnd + 120);
    timers.push(doneTimer);
    playbackTimersRef.current = timers;
  };

  const handleClearRecording = () => {
    stopPlayback();
    setRecordedNotes([]);
    setRecordingElapsedMs(0);
    setExportStatus(null);
  };

  const handleLoadSamplePhrase = () => {
    stopPlayback();
    const inst = selectedInstrument;
    const phrase = [
      { midi: 36, startMs: 0, durationMs: 420 }, // C2 bass root
      { midi: 48, startMs: 0, durationMs: 420 }, // C3
      { midi: 60, startMs: 220, durationMs: 260 }, // C4
      { midi: 64, startMs: 440, durationMs: 260 }, // E4
      { midi: 67, startMs: 660, durationMs: 260 }, // G4
      { midi: 72, startMs: 880, durationMs: 360 }, // C5
      { midi: 76, startMs: 1120, durationMs: 320 }, // E5
      { midi: 79, startMs: 1360, durationMs: 320 }, // G5
      { midi: 84, startMs: 1620, durationMs: 440 }, // C6
      { midi: 96, startMs: 1920, durationMs: 560 }, // C7 peak
    ];
    const sampleNotes: RecordedNoteEvent[] = phrase.map((n, idx) => ({
      id: `sample-${Date.now()}-${idx}`,
      midi: n.midi,
      velocity: 102,
      startMs: n.startMs,
      durationMs: n.durationMs,
      program: inst.midiProgram,
      isDrumKit: inst.isDrumKit,
      instrumentName: inst.name,
    }));
    setRecordedNotes(sampleNotes);
    setExportStatus(`Loaded sample C2–C7 phrase (${inst.name}).`);
  };

  const handleExportMidi = () => {
    if (recordedNotes.length === 0) return;
    const sortedNotes = [...recordedNotes].sort((a, b) => a.startMs - b.startMs);
    const bytes = encodeMidiFile({
      bpm,
      trackName: `${selectedInstrument.name} (C2-C7)`,
      notes: sortedNotes,
    });
    const safeBytes = new Uint8Array(bytes);
    const blob = new Blob([safeBytes], { type: 'audio/midi' });
    const url = URL.createObjectURL(blob);
    const filename = `${selectedInstrument.id}-c2-c7.mid`;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportStatus(`Exported ${filename} (${sortedNotes.length} notes at ${bpm} BPM).`);
  };

  const handleSelectSection = (section: WorkspaceSection) => {
    setActiveSection(section);
    setIsInstrumentPickerOpen(section === 'instruments');
  };

  const handleToggleInstrumentPicker = () => {
    const nextOpen = !isInstrumentPickerOpen;
    setIsInstrumentPickerOpen(nextOpen);
    setActiveSection(nextOpen ? 'instruments' : 'keyboard');
  };

  const handleStepInstrument = (delta: -1 | 1) => {
    const idx = INSTRUMENTS_SORTED.findIndex((i) => i.id === selectedInstrument.id);
    const nextIdx =
      (idx + delta + INSTRUMENTS_SORTED.length) % INSTRUMENTS_SORTED.length;
    setSelectedInstrument(INSTRUMENTS_SORTED[nextIdx]);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#111317]">
      <TopBar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        recordedNoteCount={recordedNotes.length}
        onExportMidi={handleExportMidi}
      />

      {/* Mobile section navigation */}
      <div className="md:hidden bg-white border-b border-[#E2E5EA] px-4 py-2 flex items-center gap-2">
        {(['keyboard', 'instruments', 'keyguide'] as const).map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => handleSelectSection(sec)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === sec
                ? 'bg-[#111317] text-white'
                : 'text-[#525866] hover:text-[#111317]'
            }`}
          >
            {sec === 'keyboard'
              ? 'Keyboard'
              : sec === 'instruments'
                ? 'Instruments'
                : 'Key Guide'}
          </button>
        ))}
      </div>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-4">
        <StudioControlStrip
          selectedInstrument={selectedInstrument}
          isInstrumentPickerOpen={isInstrumentPickerOpen}
          onToggleInstrumentPicker={handleToggleInstrumentPicker}
          onStepInstrument={handleStepInstrument}
          activeNotes={activeNotes}
          keyMapMode={keyMapMode}
          onChangeKeyMapMode={setKeyMapMode}
          dawBaseOctave={dawBaseOctave}
          onChangeDawOctave={(delta) =>
            setDawBaseOctave((o) => Math.max(2, Math.min(5, o + delta)))
          }
          sustain={sustain}
          onToggleSustain={() => setSustain((s) => !s)}
          showKeyBindings={showKeyBindings}
          onToggleKeyBindings={() => setShowKeyBindings((v) => !v)}
          showAllNoteNames={showAllNoteNames}
          onToggleAllNoteNames={() => setShowAllNoteNames((v) => !v)}
          volume={volume}
          onChangeVolume={setVolume}
          reverb={reverb}
          onChangeReverb={setReverb}
        />

        {isInstrumentPickerOpen && (
          <InstrumentPicker
            selectedInstrument={selectedInstrument}
            onSelectInstrument={(inst) => {
              setSelectedInstrument(inst);
            }}
            onClose={() => {
              setIsInstrumentPickerOpen(false);
              setActiveSection('keyboard');
            }}
          />
        )}

        {activeSection === 'keyguide' && !isInstrumentPickerOpen && <KeyGuidePanel />}

        <PianoKeyboard
          activeNotes={activeNotes}
          keyLabels={keyLabels}
          showAllNoteNames={showAllNoteNames}
          showKeyBindings={showKeyBindings}
          onNoteOn={handleNoteOn}
          onNoteOff={handleNoteOff}
        />

        <MidiRecorderBar
          isRecording={isRecording}
          isPlayingBack={isPlayingBack}
          recordedNotes={recordedNotes}
          recordingElapsedMs={recordingElapsedMs}
          bpm={bpm}
          onChangeBpm={setBpm}
          onToggleRecord={handleToggleRecord}
          onTogglePlayback={handleTogglePlayback}
          onClearRecording={handleClearRecording}
          onLoadSamplePhrase={handleLoadSamplePhrase}
          onExportMidi={handleExportMidi}
        />

        {exportStatus && (
          <div
            role="status"
            aria-live="polite"
            className="text-xs text-[#374151] px-1 flex items-center justify-between"
          >
            <span>{exportStatus}</span>
            <button
              type="button"
              onClick={() => setExportStatus(null)}
              className="text-[#525866] hover:text-[#111317] underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
