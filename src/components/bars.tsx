import type { Comparison } from "@/content/schema";

/** One measure, ordered steps, one hue. The final step is solid and every bar is labelled. */
export function Bars({ data }: { data: Comparison }) {
  const lastIndex = data.bars.length - 1;
  return (
    <figure>
      <figcaption className="font-semibold">{data.title}</figcaption>
      <dl className="mt-5 grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3">
        {data.bars.map((bar, i) => (
          <div key={bar.label} className="contents">
            <dt className="max-w-[9.5rem] text-[0.9375rem] leading-tight">{bar.label}</dt>
            <dd className="flex items-center gap-3">
              <span
                data-reveal="bar"
                className="block h-6 rounded-r-[4px]"
                style={{
                  width: `calc((100% - 4rem) * ${bar.value / data.max})`,
                  background: i === lastIndex ? "currentColor" : "color-mix(in oklab, currentColor 38%, transparent)",
                }}
              />
              <span className="tabular-nums">{bar.display}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 max-w-[52ch] text-[0.9375rem] opacity-80">{data.note}</p>
    </figure>
  );
}
