import { useMemo, useState } from 'react';
import { Search, X, Check } from 'lucide-react';
import {
  INSTRUMENTS_SORTED,
  INSTRUMENT_CATEGORIES,
  InstrumentCategory,
  InstrumentDefinition,
} from '../data/instruments';

interface InstrumentPickerProps {
  selectedInstrument: InstrumentDefinition;
  onSelectInstrument: (instrument: InstrumentDefinition) => void;
  onClose?: () => void;
}

export function InstrumentPicker({
  selectedInstrument,
  onSelectInstrument,
  onClose,
}: InstrumentPickerProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<InstrumentCategory | 'All'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INSTRUMENTS_SORTED.filter((inst) => {
      if (activeCategory !== 'All' && inst.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.category.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  return (
    <section
      aria-label="Instrument Directory"
      className="bg-white border border-[#E2E5EA] rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-[#E2E5EA] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#111317]">
            Instrument Library
          </h2>
          <p className="text-xs text-[#525866] mt-0.5">
            {INSTRUMENTS_SORTED.length} instruments available · Active:{' '}
            <span className="font-medium text-[#111317]">{selectedInstrument.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-1 max-w-md justify-end">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-4 h-4 text-[#8A919E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="instrument-search-input" className="sr-only">
              Search instruments
            </label>
            <input
              id="instrument-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 179 instruments..."
              className="w-full pl-9 pr-8 py-2 text-sm bg-[#F4F5F7] border border-[#E2E5EA] rounded-lg text-[#111317] placeholder:text-[#8A919E] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear instrument search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A919E] hover:text-[#111317] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close instrument directory"
              className="px-3 py-2 text-xs font-medium text-[#525866] hover:text-[#111317] bg-[#F4F5F7] hover:bg-[#ECEEF2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div
        role="tablist"
        aria-label="Instrument categories"
        className="px-5 py-2.5 border-b border-[#E2E5EA] bg-[#FAFAFB] flex items-center gap-1.5 overflow-x-auto studio-scroll"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'All'}
          onClick={() => setActiveCategory('All')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeCategory === 'All'
              ? 'bg-[#111317] text-white'
              : 'text-[#525866] hover:text-[#111317] hover:bg-[#ECEEF2]'
          }`}
        >
          All ({INSTRUMENTS_SORTED.length})
        </button>
        {INSTRUMENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === cat
                ? 'bg-[#111317] text-white'
                : 'text-[#525866] hover:text-[#111317] hover:bg-[#ECEEF2]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Instrument Grid */}
      <div className="p-4 max-h-[380px] overflow-y-auto studio-scroll">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-[#111317]">
              No instruments match &ldquo;{query}&rdquo;
            </p>
            <p className="text-xs text-[#525866] mt-1">
              Try clearing your search or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="mt-3 px-4 py-2 text-xs font-medium bg-[#F4F5F7] hover:bg-[#ECEEF2] text-[#111317] rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {filtered.map((inst) => {
              const isSelected = inst.id === selectedInstrument.id;
              return (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => onSelectInstrument(inst)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#111317]'
                      : 'bg-white border-[#E2E5EA] hover:border-[#B6BDC9] hover:bg-[#F8F9FA] text-[#111317]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{inst.name}</div>
                    <div className="text-[11px] text-[#525866] truncate">
                      {inst.category} ·{' '}
                      <span className="font-mono">
                        {inst.isDrumKit ? `Kit ${inst.midiProgram}` : `GM ${inst.midiProgram + 1}`}
                      </span>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
