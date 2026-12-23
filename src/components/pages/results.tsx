import { T } from "@/components/site";
import type { Both } from "@/content/both";
import { esports, finals, honors } from "@/content/esports";

const kol: Both = { id: "Kosayu Olympic League, Malang", en: "Kosayu Olympic League, Malang" };
const rows: { name: Both; where: Both; result: Both }[] = [
  ...finals.toReversed().map((f) => ({ name: { id: `Mobile Legends ${f.year}`, en: `Mobile Legends ${f.year}` }, where: kol, result: f.result })),
  ...esports.cups.map((c) => ({ name: c.name, where: c.when, result: c.result })),
];
/** Best first. */
const rank = ["Juara", "Juara 1", "Juara 2", "Runner-up", "Juara 3", "Finalis", "10 besar", "Semifinalis"];
const all = [...honors.map((h) => ({ name: { id: h.event, en: h.event }, where: h.host, result: h.result })), ...rows].sort((a, b) => rank.indexOf(a.result.id) - rank.indexOf(b.result.id));

export const Results = () => (
  <ul className="results">
    {all.map((r) => (
      <li key={r.name.en}>
        <strong>
          <T v={r.result} />
        </strong>
        <span>
          <T v={r.name} />
        </span>
        <span>
          <T v={r.where} />
        </span>
      </li>
    ))}
  </ul>
);
