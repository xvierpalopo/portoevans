import type { Language } from "@/content/schema";

const levels = [
  { level: "daily", title: "Daily languages" },
  { level: "learning", title: "Learning" },
] as const;

export function LanguageList({ languages }: { languages: Language[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
      {levels.map(({ level, title }) => (
        <div key={level}>
          <h3 className="t-3">{title}</h3>
          <dl className="rule mt-4 border-t">
            {languages
              .filter((language) => language.level === level)
              .map((language) => (
                <div key={language.name} className="rule grid gap-x-6 border-b py-3.5 sm:grid-cols-[2fr_3fr]">
                  <dt className="font-semibold">{language.name}</dt>
                  <dd className="quiet">{language.note}</dd>
                </div>
              ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
