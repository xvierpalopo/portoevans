import type { CSSProperties } from "react";
import type { EsportsStop } from "@/content/schema";

const clock = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
};

/** Results widen along the type’s own axis as they improve. Each stream gets a scrub bar with its moments marked. */
export function EsportsTimeline({ stops }: { stops: EsportsStop[] }) {
  return (
    <ol className="border-t border-paper/30">
      {stops.map(({ when, result, width, event, score, text, video, moments }) => (
        <li key={event} className="grid gap-x-6 gap-y-6 border-b border-paper/30 py-[clamp(28px,3.6vw,52px)] md:grid-cols-12">
          <div className="md:col-span-5">
            <p>{when}</p>
            <h3
              data-reveal="wide"
              className="display mt-2 text-[clamp(2.3rem,4.7vw,4.7rem)] text-butter"
              style={{ fontStretch: `${width}%` }}
            >
              {result}
            </h3>
          </div>
          <div className="md:col-span-7">
            <p className="text-xl font-semibold">{event}</p>
            <p className="mt-1">{score}</p>
            {text ? <p className="mt-4 max-w-[56ch] opacity-90">{text}</p> : null}
            {video ? (
              <div className="scrub">
                <ol className="scrub-moments">
                  {moments.map(({ at, label, note }) => (
                    <li key={at} style={{ "--at": `${(at / video.length) * 100}%` } as CSSProperties}>
                      <a
                        href={`https://www.youtube.com/watch?v=${video.id}&t=${at}s`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chip"
                      >
                        {label} <span className="chip-time">{clock(at)}</span>
                        <span className="sr-only"> (YouTube, new tab)</span>
                      </a>
                      <p className="mt-2 max-w-[40ch] text-[0.9375rem] leading-snug opacity-85">{note}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
