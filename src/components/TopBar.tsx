import { Download } from 'lucide-react';

export type WorkspaceSection = 'keyboard' | 'instruments' | 'keyguide';

interface TopBarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  recordedNoteCount: number;
  onExportMidi: () => void;
}

export function TopBar({
  activeSection,
  onSelectSection,
  recordedNoteCount,
  onExportMidi,
}: TopBarProps) {
  return (
    <header className="w-full bg-white border-b border-[#E2E5EA]">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection('keyboard');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#111317] whitespace-nowrap shrink-0"
        >
          Keystone 61
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary workspace navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
          <button
            type="button"
            onClick={() => onSelectSection('keyboard')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'keyboard'
                ? 'border-[#2563EB] text-[#111317]'
                : 'border-transparent text-[#525866] hover:text-[#111317]'
            }`}
          >
            Keyboard
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('instruments')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'instruments'
                ? 'border-[#2563EB] text-[#111317]'
                : 'border-transparent text-[#525866] hover:text-[#111317]'
            }`}
          >
            Instruments
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('keyguide')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'keyguide'
                ? 'border-[#2563EB] text-[#111317]'
                : 'border-transparent text-[#525866] hover:text-[#111317]'
            }`}
          >
            Key Guide
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportMidi}
            disabled={recordedNoteCount === 0}
            aria-label={
              recordedNoteCount > 0
                ? `Export MIDI (${recordedNoteCount} notes)`
                : 'Export MIDI (record notes first)'
            }
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              recordedNoteCount > 0
                ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] cursor-pointer shadow-xs'
                : 'bg-[#ECEEF2] text-[#8A919E] cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Export MIDI{recordedNoteCount > 0 ? ` (${recordedNoteCount})` : ''}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
