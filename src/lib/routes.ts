import type { Both, Lang } from "@/content/both";

const paths = {
  home: { id: "/", en: "/en" },
  work: { id: "/karya", en: "/en/work" },
  esports: { id: "/esports", en: "/en/esports" },
  story: { id: "/cerita", en: "/en/story" },
  degree: { id: "/jurusan", en: "/en/degree" },
  tools: { id: "/alat", en: "/en/tools" },
} satisfies Record<string, Both>;

export type Place = keyof typeof paths;
export const places = Object.keys(paths) as Place[];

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
