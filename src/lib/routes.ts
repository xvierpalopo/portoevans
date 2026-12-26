import type { Both, Lang } from "@/content/both";

const paths = {
  home: { id: "/", en: "/en" },
  work: { id: "/karya", en: "/en/work" },
  esports: { id: "/lomba", en: "/en/competitions" },
  story: { id: "/cerita", en: "/en/story" },
  degree: { id: "/jurusan", en: "/en/degree" },
  tools: { id: "/alat", en: "/en/tools" },
  arena: { id: "/arena", en: "/en/arena" },
} satisfies Record<string, Both>;

export type Place = keyof typeof paths;
export const places = Object.keys(paths) as Place[];

/**
 * Pages that are finished but not shown. Nothing links to them and the sitemap leaves them out.
 * To bring Cerita back: empty this set and drop the underscore from `app/(id)/_cerita` and `app/(en)/en/_story`.
 */
export const hidden: ReadonlySet<Place> = new Set<Place>(["story"]);

export const pathFor = (to: Place, lang: Lang, slug?: string) => paths[to][lang] + (slug ? `/${slug}` : "");

/** The same page in the other language. */
export function inLang(pathname: string, lang: Lang) {
  for (const place of places) {
    for (const path of Object.values(paths[place])) {
      if (pathname === path) return paths[place][lang];
      if (place !== "home" && pathname.startsWith(`${path}/`)) return paths[place][lang] + pathname.slice(path.length);
    }
  }
  return paths.home[lang];
}
