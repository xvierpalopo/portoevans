import type { Language } from "@/content/schema";

const levels = [
  { level: "daily", title: "In daily use" },
  { level: "learning", title: "Still learning, so still squeezed" },
] as const;

/** Fluency is drawn with the lens: daily languages sit at full width, new ones stay squeezed until you point at them. */
export function LanguageList({ languages }: { languages: Language[] }) {
  return (
    <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
      {levels.map(({ level, title }) => (
        <div key={level}>
          <h3 className="text-xl font-semibold">{title}</h3>
          <ul className="mt-4 border-t border-current/30">
            {languages
              .filter((language) => language.level === level)
              .map((language) => (
                <li key={language.name} className="lang" data-level={level}>
                  <span className="display lang-name">{language.name}</span>
                  <span className="lang-note">{language.note}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
