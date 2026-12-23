const WORDS = ["Light", "Gentle", "Moderate", "Heavy", "Relentless"];

/** Five aperture ovals. The rating is also written out, so shape is never the only cue. */
export function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-4">
      <span className="w-[5.5rem] text-[0.9375rem]">{label}</span>
      <span className="flex gap-1" aria-hidden="true">
        {WORDS.map((word, i) => (
          <svg key={word} viewBox="0 0 14 22" className="h-[22px] w-[14px]">
            <ellipse
              cx="7"
              cy="11"
              rx="5.5"
              ry="9.5"
              fill={i < value ? "currentColor" : "transparent"}
              stroke="currentColor"
              strokeOpacity={i < value ? 1 : 0.45}
              strokeWidth="1.5"
            />
          </svg>
        ))}
      </span>
      <span className="text-[0.9375rem]">
        {WORDS[value - 1]}
        <span className="sr-only">, {value} out of 5</span>
      </span>
    </div>
  );
}
