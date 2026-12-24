import { T } from "@/components/site";
import { results } from "@/content/esports";

export const Results = () => (
  <ul className="results">
    {results.map((r) => (
      <li key={r.event + r.when.en}>
        <span>
          <T v={r.when} />
        </span>
        <strong>
          <T v={r.rank} />
        </strong>
        <span>{r.event}</span>
        <span>
          <T v={r.what} />
        </span>
      </li>
    ))}
  </ul>
);
