import { ChevronDown, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { InstrumentDefinition } from '../data/instruments';
import { KeyMapMode, midiToNoteName } from '../utils/keyboardMap';

interface StudioControlStripProps {
  selectedInstrument: InstrumentDefinition;
  isInstrumentPickerOpen: boolean;
  onToggleInstrumentPicker: () => void;
  onStepInstrument: (delta: -1 | 1) => void;
  activeNotes: ReadonlySet<number>;
  keyMapMode: KeyMapMode;
  onChangeKeyMapMode: (mode: KeyMapMode) => void;
  dawBaseOctave: number;
  onChangeDawOctave: (delta: -1 | 1) => void;
  sustain: boolean;
  onToggleSustain: () => void;
  showKeyBindings: boolean;
  onToggleKeyBindings: () => void;
  showAllNoteNames: boolean;
  onToggleAllNoteNames: () => void;
  volume: number;
  onChangeVolume: (val: number) => void;
  reverb: number;
  onChangeReverb: (val: number) => void;
}

export function StudioControlStrip({
  selectedInstrument,
  isInstrumentPickerOpen,
  onToggleInstrumentPicker,
  onStepInstrument,
  activeNotes,
  keyMapMode,
  onChangeKeyMapMode,
  dawBaseOctave,
  onChangeDawOctave,
  sustain,
  onToggleSustain,
  showKeyBindings,
  onToggleKeyBindings,
  showAllNoteNames,
  onToggleAllNoteNames,
  volume,
  onChangeVolume,
  reverb,
  onChangeReverb,
}: StudioControlStripProps) {
  const activeNoteLabels = Array.from(activeNotes)
    .sort((a, b) => a - b)
    .map((m) => midiToNoteName(m));

  return (
    <section
      aria-label="Synthesizer and Keyboard Controls"
      className="bg-white border border-[#E2E5EA] rounded-xl p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Instrument Selector + Step */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center rounded-lg border border-[#E2E5EA] bg-[#FAFAFB] overflow-hidden">
            <button
              type="button"
              onClick={() => onStepInstrument(-1)}
              aria-label="Previous instrument"
              className="p-2.5 text-[#525866] hover:text-[#111317] hover:bg-[#ECEEF2] transition-colors border-r border-[#E2E5EA] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleInstrumentPicker}
              aria-expanded={isInstrumentPickerOpen}
              aria-label={`Select instrument, current: ${selectedInstrument.name}`}
              className="px-3.5 py-2 flex items-center gap-3 text-left hover:bg-[#F1F3F5] transition-colors min-w-[200px] sm:min-w-[250px] cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[#525866] truncate">
                  {selectedInstrument.category} ·{' '}
                  <span className="font-mono">
                    {selectedInstrument.isDrumKit
                      ? `Kit ${selectedInstrument.midiProgram}`
                      : `GM ${selectedInstrument.midiProgram + 1}`}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#111317] truncate">
                  {selectedInstrument.name}
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#525866] shrink-0 transition-transform ${
                  isInstrumentPickerOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => onStepInstrument(1)}
              aria-label="Next instrument"
              className="p-2.5 text-[#525866] hover:text-[#111317] hover:bg-[#ECEEF2] transition-colors border-l border-[#E2E5EA] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Active Note Readout */}
          <div
            aria-live="polite"
            data-testid="active-notes-readout"
            className="hidden sm:flex items-center px-3 py-2 rounded-lg bg-[#F4F5F7] border border-[#E2E5EA] min-w-[110px] h-[46px]"
          >
            <div>
              <div className="text-[10px] font-medium text-[#525866] leading-tight">
                Active Notes
              </div>
              <div className="text-xs font-mono font-semibold text-[#111317] truncate max-w-[140px]">
                {activeNoteLabels.length > 0 ? activeNoteLabels.join(' ') : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Key Mapping Mode + Toggles + Audio Mix */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Keyboard Mapping Mode */}
          <div className="flex items-center gap-1 p-1 bg-[#F4F5F7] rounded-lg border border-[#E2E5EA]">
            <button
              type="button"
              onClick={() => onChangeKeyMapMode('full61')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                keyMapMode === 'full61'
                  ? 'bg-white text-[#111317] shadow-xs'
                  : 'text-[#525866] hover:text-[#111317]'
              }`}
            >
              Full 61-Key (C2–C7)
            </button>
            <button
              type="button"
              onClick={() => onChangeKeyMapMode('daw2Octave')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                keyMapMode === 'daw2Octave'
                  ? 'bg-white text-[#111317] shadow-xs'
                  : 'text-[#525866] hover:text-[#111317]'
              }`}
            >
              DAW 2-Octave
            </button>
          </div>

          {keyMapMode === 'daw2Octave' && (
            <div className="flex items-center gap-1 border border-[#E2E5EA] rounded-lg px-1.5 py-1 bg-[#FAFAFB]">
              <button
                type="button"
                onClick={() => onChangeDawOctave(-1)}
                disabled={dawBaseOctave <= 2}
                aria-label="Shift DAW octave down"
                className="p-1 text-[#525866] hover:text-[#111317] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="text-xs font-mono font-semibold text-[#111317] px-1">
                C{dawBaseOctave}–C{Math.min(7, dawBaseOctave + 2)}
              </span>
              <button
                type="button"
                onClick={() => onChangeDawOctave(1)}
                disabled={dawBaseOctave >= 5}
                aria-label="Shift DAW octave up"
                className="p-1 text-[#525866] hover:text-[#111317] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Sustain & Display Toggles */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSustain}
              aria-pressed={sustain}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sustain
                  ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                  : 'bg-white border-[#E2E5EA] text-[#525866] hover:text-[#111317]'
              }`}
            >
              Sustain {sustain ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={onToggleKeyBindings}
              aria-pressed={showKeyBindings}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showKeyBindings
                  ? 'bg-[#111317] border-[#111317] text-white'
                  : 'bg-white border-[#E2E5EA] text-[#525866] hover:text-[#111317]'
              }`}
            >
              Key Labels
            </button>
            <button
              type="button"
              onClick={onToggleAllNoteNames}
              aria-pressed={showAllNoteNames}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showAllNoteNames
                  ? 'bg-[#111317] border-[#111317] text-white'
                  : 'bg-white border-[#E2E5EA] text-[#525866] hover:text-[#111317]'
              }`}
            >
              All Notes
            </button>
          </div>

          {/* Volume & Reverb Sliders */}
          <div className="flex items-center gap-3 xl:pl-3 xl:border-l xl:border-[#E2E5EA]">
            <label className="flex items-center gap-1.5 text-xs text-[#525866]">
              <Volume2 className="w-3.5 h-3.5 text-[#525866]" aria-hidden="true" />
              <span className="sr-only">Master Volume</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                aria-label={`Volume ${Math.round(volume * 100)}%`}
                className="w-16 accent-[#2563EB] cursor-pointer"
              />
              <span className="font-mono text-[11px] w-7 text-right">
                {Math.round(volume * 100)}%
              </span>
            </label>
            <label className="flex items-center gap-1.5 text-xs text-[#525866]">
              <span>Verb</span>
              <input
                type="range"
                min={0}
                max={80}
                value={Math.round(reverb * 100)}
                onChange={(e) => onChangeReverb(Number(e.target.value) / 100)}
                aria-label={`Reverb ${Math.round(reverb * 100)}%`}
                className="w-14 accent-[#2563EB] cursor-pointer"
              />
              <span className="font-mono text-[11px] w-7 text-right">
                {Math.round(reverb * 100)}%
              </span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
