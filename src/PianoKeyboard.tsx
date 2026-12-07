import { useEffect, useRef } from 'react';
import {
  PIANO_KEYS,
  WHITE_KEY_COUNT,
  PianoKeyInfo,
} from '../utils/keyboardMap';

interface PianoKeyboardProps {
  activeNotes: ReadonlySet<number>;
  keyLabels: ReadonlyMap<number, string>;
  showAllNoteNames: boolean;
  showKeyBindings: boolean;
  onNoteOn: (midi: number) => void;
  onNoteOff: (midi: number) => void;
}

const WHITE_KEYS = PIANO_KEYS.filter((k) => !k.isBlack);
const BLACK_KEYS = PIANO_KEYS.filter((k) => k.isBlack);

function getBlackKeyLeftPercent(key: PianoKeyInfo): number {
  // Subtle authentic piano offset for C#, D#, F#, G#, A#
  const whiteStep = 100 / WHITE_KEY_COUNT;
  const fineOffsets: Record<string, number> = {
    'C#': -0.06,
    'D#': 0.06,
    'F#': -0.08,
    'G#': 0,
    'A#': 0.08,
  };
  const offset = fineOffsets[key.pitchClass] ?? 0;
  return (key.whiteIndex + 1 + offset) * whiteStep;
}

export function PianoKeyboard({
  activeNotes,
  keyLabels,
  showAllNoteNames,
  showKeyBindings,
  onNoteOn,
  onNoteOff,
}: PianoKeyboardProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pointerDownRef = useRef(false);
  const pointerMidiRef = useRef<number | null>(null);

  useEffect(() => {
    const handleGlobalPointerUp = () => {
      if (pointerDownRef.current) {
        pointerDownRef.current = false;
        if (pointerMidiRef.current !== null) {
          onNoteOff(pointerMidiRef.current);
          pointerMidiRef.current = null;
        }
      }
    };
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerUp);
    };
  }, [onNoteOff]);

  const handleKeyPointerDown = (midi: number, e: React.PointerEvent) => {
    e.preventDefault();
    pointerDownRef.current = true;
    if (pointerMidiRef.current !== null && pointerMidiRef.current !== midi) {
      onNoteOff(pointerMidiRef.current);
    }
    pointerMidiRef.current = midi;
    onNoteOn(midi);
  };

  const handleKeyPointerEnter = (midi: number) => {
    if (!pointerDownRef.current) return;
    if (pointerMidiRef.current !== null && pointerMidiRef.current !== midi) {
      onNoteOff(pointerMidiRef.current);
    }
    pointerMidiRef.current = midi;
    onNoteOn(midi);
  };

  const scrollToOctave = (octave: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector(`[data-note="C${octave}"]`) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const whiteKeyWidthPct = 100 / WHITE_KEY_COUNT;
  const blackKeyWidthPct = whiteKeyWidthPct * 0.62;

  return (
    <div className="bg-[#181A1F] rounded-xl p-3 sm:p-4 border border-[#2A2D35] shadow-sm">
      {/* Compact Octave Quick-Jump Bar (helpful on mobile / tablet screens) */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#9BA3B0] whitespace-nowrap shrink-0">
          <span>C2–C7</span>
          <span aria-hidden="true">·</span>
          <span>61 Keys</span>
        </div>
        <div className="flex items-center gap-1 shrink-0" role="group" aria-label="Jump to octave">
          {[2, 3, 4, 5, 6, 7].map((oct) => (
            <button
              key={oct}
              type="button"
              onClick={() => scrollToOctave(oct)}
              className="px-2 py-0.5 text-[11px] font-mono text-[#C7CDD8] hover:text-white bg-[#23262E] hover:bg-[#2F333D] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              C{oct}
            </button>
          ))}
        </div>
      </div>

      {/* Piano Keybed */}
      <div
        ref={scrollContainerRef}
        className="overflow-x-auto studio-scroll pb-1"
      >
        <div
          data-testid="piano-keybed"
          className="relative select-none touch-none min-w-[1040px] w-full h-[220px] sm:h-[248px] bg-[#121317] pt-1.5 px-0.5 rounded-b-lg"
        >
          {/* Classic crimson keybed felt strip */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#7F1D1D] z-20 rounded-t-xs pointer-events-none" />

          {/* White Keys Layer */}
          <div className="relative flex w-full h-full">
            {WHITE_KEYS.map((key) => {
              const isActive = activeNotes.has(key.midi);
              const keyLabel = keyLabels.get(key.midi);
              const showNote = showAllNoteNames || key.pitchClass === 'C';

              return (
                <button
                  key={key.midi}
                  type="button"
                  data-midi={key.midi}
                  data-note={key.noteName}
                  aria-label={`${key.noteName}${keyLabel ? ` (Key ${keyLabel})` : ''}`}
                  aria-pressed={isActive}
                  onPointerDown={(e) => handleKeyPointerDown(key.midi, e)}
                  onPointerEnter={() => handleKeyPointerEnter(key.midi)}
                  style={{ width: `${whiteKeyWidthPct}%` }}
                  className={`relative h-full border-r border-[#D1D5DB] last:border-r-0 rounded-b-[5px] flex flex-col items-center justify-end pb-2 transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:z-10 cursor-pointer ${
                    isActive
                      ? 'bg-[#DBEAFE] text-[#1E3A8A] translate-y-[2px] shadow-inner'
                      : 'bg-gradient-to-b from-[#F8F9FA] via-[#FFFFFF] to-[#F3F4F6] text-[#525866] hover:from-[#FFFFFF] hover:to-[#EDF0F4]'
                  }`}
                >
                  {showKeyBindings && keyLabel && (
                    <span
                      className={`font-mono text-[10px] leading-none font-semibold px-1 py-0.5 rounded mb-1 ${
                        isActive
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#ECEEF2] text-[#272B33]'
                      }`}
                    >
                      {keyLabel}
                    </span>
                  )}
                  {showNote && (
                    <span
                      className={`font-mono text-[10px] leading-none ${
                        key.pitchClass === 'C'
                          ? isActive
                            ? 'font-bold text-[#1D4ED8]'
                            : 'font-bold text-[#111317]'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {key.noteName}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Black Keys Layer */}
          <div className="absolute top-1.5 left-0.5 right-0.5 h-[61%] pointer-events-none">
            {BLACK_KEYS.map((key) => {
              const isActive = activeNotes.has(key.midi);
              const keyLabel = keyLabels.get(key.midi);
              const leftPct = getBlackKeyLeftPercent(key);

              return (
                <button
                  key={key.midi}
                  type="button"
                  data-midi={key.midi}
                  data-note={key.noteName}
                  aria-label={`${key.noteName}${keyLabel ? ` (Key ${keyLabel})` : ''}`}
                  aria-pressed={isActive}
                  onPointerDown={(e) => handleKeyPointerDown(key.midi, e)}
                  onPointerEnter={() => handleKeyPointerEnter(key.midi)}
                  style={{
                    left: `calc(${leftPct}% - ${blackKeyWidthPct / 2}%)`,
                    width: `${blackKeyWidthPct}%`,
                  }}
                  className={`pointer-events-auto absolute top-0 h-full rounded-b-[4px] flex flex-col items-center justify-end pb-2 transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-[#60A5FA] cursor-pointer ${
                    isActive
                      ? 'bg-[#2563EB] text-white translate-y-[2px] border border-[#1D4ED8]'
                      : 'bg-gradient-to-b from-[#2A2E37] via-[#181A20] to-[#0F1115] text-[#D1D5DB] border-x border-b border-[#090A0D] shadow-[0_3px_5px_rgba(0,0,0,0.45)] hover:from-[#343944]'
                  }`}
                >
                  {showKeyBindings && keyLabel && (
                    <span
                      className={`font-mono text-[9px] leading-none font-semibold px-0.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white/10 text-[#E5E7EB]'
                      }`}
                    >
                      {keyLabel}
                    </span>
                  )}
                  {showAllNoteNames && (
                    <span className="font-mono text-[8px] leading-none mt-1 text-[#9CA3AF]">
                      {key.noteName}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
