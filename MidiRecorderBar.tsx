import { Circle, Square, Play, Trash2, Download, Sparkles } from 'lucide-react';
import { RecordedNoteEvent } from '../utils/midiExport';
import { MAX_MIDI, MIN_MIDI, midiToNoteName } from '../utils/keyboardMap';

interface MidiRecorderBarProps {
  isRecording: boolean;
  isPlayingBack: boolean;
  recordedNotes: readonly RecordedNoteEvent[];
  recordingElapsedMs: number;
  bpm: number;
  onChangeBpm: (bpm: number) => void;
  onToggleRecord: () => void;
  onTogglePlayback: () => void;
  onClearRecording: () => void;
  onLoadSamplePhrase: () => void;
  onExportMidi: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, ms) / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1).padStart(4, '0');
  return `${String(mins).padStart(2, '0')}:${secs}`;
}

export function MidiRecorderBar({
  isRecording,
  isPlayingBack,
  recordedNotes,
  recordingElapsedMs,
  bpm,
  onChangeBpm,
  onToggleRecord,
  onTogglePlayback,
  onClearRecording,
  onLoadSamplePhrase,
  onExportMidi,
}: MidiRecorderBarProps) {
  const totalDurationMs = isRecording
    ? recordingElapsedMs
    : recordedNotes.reduce((max, n) => Math.max(max, n.startMs + n.durationMs), 0);

  return (
    <section
      aria-label="MIDI Recorder and Export"
      className="bg-white border border-[#E2E5EA] rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Transport Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRecord}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isRecording
                ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                : 'bg-[#111317] text-white hover:bg-[#272B33]'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Stop Recording</span>
              </>
            ) : (
              <>
                <Circle className="w-3.5 h-3.5 text-[#EF4444] fill-current" aria-hidden="true" />
                <span>Record</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePlayback}
            disabled={isRecording || recordedNotes.length === 0}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isRecording || recordedNotes.length === 0
                ? 'border-[#E2E5EA] bg-[#F8F9FA] text-[#9CA3AF] cursor-not-allowed'
                : isPlayingBack
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] cursor-pointer'
                  : 'border-[#E2E5EA] bg-white text-[#111317] hover:bg-[#F4F5F7] cursor-pointer'
            }`}
          >
            {isPlayingBack ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Stop Playback</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Play Take</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onLoadSamplePhrase}
            disabled={isRecording || isPlayingBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E2E5EA] bg-white text-[#374151] hover:bg-[#F4F5F7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#525866]" aria-hidden="true" />
            <span>Load Sample</span>
          </button>

          <button
            type="button"
            onClick={onClearRecording}
            disabled={recordedNotes.length === 0 || isRecording}
            aria-label="Clear recorded take"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E2E5EA] bg-white text-[#525866] hover:text-[#DC2626] hover:border-[#FCA5A5] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>

        {/* Right: Tempo + Live Take Stats + Download .mid */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="midi-bpm-input" className="text-xs font-medium text-[#525866]">
              Tempo
            </label>
            <input
              id="midi-bpm-input"
              type="number"
              min={40}
              max={240}
              value={bpm}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed)) {
                  onChangeBpm(Math.max(40, Math.min(240, parsed)));
                }
              }}
              className="w-16 px-2 py-1.5 text-xs font-mono text-right bg-[#F4F5F7] border border-[#E2E5EA] rounded-md text-[#111317] focus:outline-none focus:border-[#2563EB]"
            />
            <span className="text-xs font-mono text-[#525866]">BPM</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#525866] font-mono">
            <span data-testid="recorded-count">{recordedNotes.length} notes</span>
            <span aria-hidden="true">·</span>
            <span>{formatDuration(totalDurationMs)}</span>
          </div>

          <button
            type="button"
            onClick={onExportMidi}
            disabled={recordedNotes.length === 0}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              recordedNotes.length > 0
                ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] cursor-pointer'
                : 'bg-[#ECEEF2] text-[#8A919E] cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download .mid</span>
          </button>
        </div>
      </div>

      {/* Piano Roll Preview */}
      <div className="mt-4 pt-3 border-t border-[#ECEEF2]">
        {recordedNotes.length === 0 ? (
          <div className="h-16 flex items-center justify-center bg-[#FAFAFB] border border-dashed border-[#D8DCE3] rounded-lg px-4 text-center">
            <p className="text-xs text-[#525866]">
              {isRecording
                ? 'Recording armed — play any keys from C2 to C7 using your mouse or computer keyboard.'
                : 'Press Record and play keys to capture a MIDI performance, or click Load Sample to preview.'}
            </p>
          </div>
        ) : (
          <div
            aria-label="Recorded MIDI piano roll preview"
            className="relative h-20 bg-[#F8F9FB] border border-[#E2E5EA] rounded-lg overflow-hidden"
          >
            {recordedNotes.map((note) => {
              const span = Math.max(800, totalDurationMs);
              const leftPct = (note.startMs / span) * 100;
              const widthPct = Math.max(0.6, (note.durationMs / span) * 100);
              const pitchRatio = (note.midi - MIN_MIDI) / (MAX_MIDI - MIN_MIDI);
              const topPct = (1 - pitchRatio) * 82 + 6;
              return (
                <div
                  key={note.id}
                  title={`${midiToNoteName(note.midi)} · ${note.instrumentName}`}
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    top: `${topPct}%`,
                  }}
                  className="absolute h-1.5 rounded-xs bg-[#2563EB]/85"
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
