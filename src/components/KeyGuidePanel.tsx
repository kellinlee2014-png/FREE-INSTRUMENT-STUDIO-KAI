import { MIN_MIDI, MAX_MIDI, midiToNoteName, getFull61BindingForMidi } from '../utils/keyboardMap';

const KEYBOARD_GROUPS = [
  { title: 'Bottom Row (C2 – A2)', startMidi: 36, endMidi: 45 },
  { title: 'Home Row (A#2 – G#3)', startMidi: 46, endMidi: 56 },
  { title: 'Top Alpha Row (A3 – A4)', startMidi: 57, endMidi: 69 },
  { title: 'Number Row (A#4 – A#5)', startMidi: 70, endMidi: 82 },
  { title: 'Shift + Bottom Row (B5 – G#6)', startMidi: 83, endMidi: 92 },
  { title: 'Shift + Home Row (A6 – C7)', startMidi: 93, endMidi: 96 },
] as const;

export function KeyGuidePanel() {
  return (
    <section
      aria-label="C2 to C7 Computer Key Mapping Guide"
      className="bg-white border border-[#E2E5EA] rounded-xl p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E2E5EA]">
        <div>
          <h2 className="font-display text-base font-semibold text-[#111317]">
            Full 61-Key Keyboard Map (C2 to C7)
          </h2>
          <p className="text-xs text-[#525866] mt-0.5">
            Every note from {midiToNoteName(MIN_MIDI)} through {midiToNoteName(MAX_MIDI)} is mapped to a dedicated keystroke. Switch to DAW 2-Octave mode anytime in the control strip.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
        {KEYBOARD_GROUPS.map((group) => {
          const items: Array<{ midi: number; note: string; keyLabel: string }> = [];
          for (let m = group.startMidi; m <= group.endMidi; m++) {
            const binding = getFull61BindingForMidi(m);
            if (binding) {
              items.push({
                midi: m,
                note: midiToNoteName(m),
                keyLabel: binding.label,
              });
            }
          }
          return (
            <div key={group.title} className="space-y-2">
              <h3 className="text-xs font-semibold text-[#111317]">{group.title}</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {items.map((item) => (
                  <div
                    key={item.midi}
                    className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-md bg-[#F4F5F7] border border-[#E2E5EA] text-xs font-mono"
                  >
                    <span className="font-semibold text-[#111317]">{item.keyLabel}</span>
                    <span className="text-[#525866]">{item.note}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
