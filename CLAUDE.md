# portoevans: project rules

Personal portfolio of Evans Kano. This file is the design system. It wins over any UI skill default.

## Concept: “House lights”

Evans builds software and makes films. The page works like a cinema: lights up for anything you read, lights down for anything you watch. Paper sections hold the work, ink sections hold video. That switch is the only visual idea, so nothing else on the page needs a trick.

The first version (“Desqueeze”, stretched headings) is retired. Never distort type: no `scaleX` on text, no width axis, no `font-stretch`.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#F3F4EF` | Reading surface, text on ink and blue |
| `ink` | `#0B1620` | Text on paper, and the ground for film and match video |
| `butter` | `#F2E394` | Results, active states, the main button on dark grounds |
| `blue` | `#16324A` | Footer, one work panel, media fallback |

Flat grounds, no textures, no gradients, no glow. Use the ground classes (`on-paper`, `on-ink`, `on-blue`, `on-butter`). They set text, `--rule`, `--quiet` and the focus ring together. There is one theme and no dark-mode toggle.

## Type

- One family: `Schibsted Grotesk`, self-hosted through `next/font`, weights 400 and 600. Its capital I has serifs, so “AI” never reads as “Al”.
- Sizes are classes in `globals.css`: `t-hero`, `t-1`, `t-2`, `t-3`, `t-lead`, `t-small`, and `prose` for body copy (60ch at most).
- No `tabular-nums`: this font’s tabular figures look typewritten. No all-caps labels, no monospace, no numbered eyebrows. Sentence case everywhere.
- Never put `clip-path` on a heading. It cuts the tails off g and y.

## Layout

- 12-column grid, 24px gutters, page margin `--margin`, section padding `--section`. Radius 6px everywhere.
- Vary the rhythm: sticky panels, a list that drives one frame, a full-bleed 2.39:1 band, an asymmetric photo grid, a results strip. Avoid two flat lists in a row.
- A hover must not move the layout. Previews change beside the list, never inside it.

## Phones

Designed at 375 to 430px, not shrunk from desktop.

- The hero is a swipeable deck. Three.js is never downloaded below 761px.
- Everything a mouse can hover, a thumb can tap, and the result opens where the tap was.
- The menu is a sheet at the bottom of the screen. Targets are 44px or taller.
- Sideways scrolling is fine inside `.chips`, `.phones`, `.path` and the deck, never on the page. Check overflow after interacting, not only on load.

## Motion

- `transform`, `opacity` and `clip-path` only. Entrance easing `cubic-bezier(.22,1,.36,1)`.
- One orchestrated moment: the hero ribbon. Around it: headings rise, media opens, work panels slide over each other, the film band widens.
- `prefers-reduced-motion`: static grid, posters instead of clips, no autoplay.
- No scroll-jacking. Sticky and scroll timelines only.

## Media

- Real screenshots, recordings and Evans’ own photos are evidence. Generated clips and stock are atmosphere and carry a credit. Never present either as something Evans shot, and never put them in “Behind the camera”.
- Every `<video>` has `muted`, `playsInline`, `webkit-playsinline`, `preload="metadata"` and a poster. Use `Loop` or `Plate`.
- YouTube goes through `src/lib/youtube.ts` (IFrame Player API, no-cookie host). The API script loads only when a player is needed. Stills come from `i.ytimg.com`, so nothing from YouTube is copied into the repository.
- Photos and clips outside projects are listed in `src/content/media.ts`. Swapping: `docs/MEDIA_SWAP_GUIDE.md`.

## Copy

- English, plain, confident, short. First person. Say what was built and what it does.
- No jokes that need explaining, no puns, no asides about homework or deadlines. Dry is fine, cute is not.
- Every number has a source in a repository, a syllabus or a broadcast. If there is no source, there is no number.
- Credit teammates by name for work they did.
- In-game names: “Vans.” in 2023, “Atychi’s Vow” in 2025.
- Instagram is `@evanskano` only. Do not add or mention other accounts.
- Never publish private emails, student numbers, open security findings or teammates’ personal data. The contact email is the one on the public GitHub profile.
- Run the `manusiakan` pass on anything visible.

## Code

- Next.js App Router, React 19, TypeScript strict, Tailwind 4 tokens in `src/app/globals.css`.
- Content lives in `src/content/*.ts` and is parsed by Zod at build time.
- `src/components/hero/engine.ts` owns every Three.js object and exposes `mount → { destroy }`. React does not touch meshes.
- App logos are symbols in `public/assets/icons/tools.svg`, listed in `src/content/kit.ts`. No icon package.
- Commits use Conventional Commits, without AI co-author or session trailers.
