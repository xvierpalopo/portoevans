const WORDS = ["Light", "Gentle", "Moderate", "Heavy", "Relentless"];

/** Five dots. The rating is also written out, so shape is never the only cue. */
export function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="t-small flex items-center gap-4">
      <span className="w-[5.5rem]">{label}</span>
      <span className="flex gap-1.5" aria-hidden="true">
        {WORDS.map((word, i) => (
          <span
            key={word}
            className={`size-3 rounded-full ${i < value ? "bg-current" : "shadow-[inset_0_0_0_1.5px_currentColor] opacity-40"}`}
          />
        ))}
      </span>
      <span>
        {WORDS[value - 1]}
        <span className="sr-only">, {value} out of 5</span>
      </span>
    </div>
  );
}
