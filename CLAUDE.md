# portoevans: project rules

Personal portfolio of Evans Kano. This file is the design system. It wins over any UI skill default.

## Concept: “Desqueeze”

An anamorphic lens squeezes the picture onto film, and the picture is stretched back in post. Evans works on both sides of that sentence, behind the camera and in the software. So the site opens as a screening room (a ribbon of moving work in 3D that lands as a contact sheet) and then becomes a dossier you can read.

One signature: headings enter horizontally squeezed (`scaleX(.5)`) and desqueeze to full width. Nothing else on the page competes with it.

## Colour

Sampled from the mottled blue studio backdrop and the yellow tee on `@evanskano`. Three brand colours, no others.

| Token | Hex | Use |
| --- | --- | --- |
| `backdrop` | `#16324A` | Hero, field notes, footer. The brand colour. |
| `backdrop-deep` | `#0E2233` | Ink on paper, text on butter |
| `backdrop-lift` | `#3C6785` | Mottling, secondary marks on blue |
| `butter` | `#F2E394` | Achievements band, primary button, focus ring, meters |
| `paper` | `#F3F4EF` | Reading surface, text on blue |
| `black` | `#0A0A0B` | The screening room: the kit, languages, esports, the favicon. Once per page. |

Sections are colour-blocked: blue, paper, butter, and one black room. There is one theme. No dark-mode toggle, because blue and paper sections already alternate and every text pair passes AA.

Project screenshots keep their own colours. So do app logos, but only while someone points at them.

## Type

- `Archivo` variable with the width axis. Display is `wdth 125`, weight 600, tight leading (0.92 to 1). UI and labels are `wdth 100`.
- `STIX Two Text` for long reading: case studies and field notes. It was drawn for scientific publishing, so it sets maths and prose equally well.
- Self-hosted through `next/font`. Sentence case everywhere. No all-caps labels, no monospace labels, no numbered eyebrows.
- Measure: 60ch at most.

Archivo and STIX replace the skill default (Helvetica, Montserrat, Poppins) because the concept needs a real width axis and a scientific text face.

## Layout

- 12-column grid, gutters 24px, page margin `clamp(20px, 4vw, 64px)`.
- Section padding `clamp(80px, 11vw, 168px)`.
- Media radius 6px everywhere, the same radius the hero shader draws. Buttons are 6px as well. No pills except the cursor label in the hero.
- Avoid three identical cards in a row. Work is an asymmetric list; achievements are a table; notes are a reading layout.

## Motion

- Only `transform`, `opacity` and `clip-path` animate. Enter easing `cubic-bezier(.22,1,.36,1)`.
- One orchestrated moment: the hero. Elsewhere: heading desqueeze and media reveal, once each.
- `prefers-reduced-motion`: the hero is a static contact sheet, videos show posters, headings are already wide.
- Focus is the second idea, used for choosing: what you point at is sharp, its neighbours go soft (`project-index.tsx`, `kit.tsx`). Blur is switched, never animated.
- Width carries meaning. Languages still being learned sit squeezed, and esports results widen as they improve.
- No scroll-jacking. The hero is a sticky stage inside a tall track and the browser owns the scroll.

## Media

- Real screenshots, recordings and Evans’ own photos are evidence. Generated plates and stock are atmosphere. Never present either as something Evans shot.
- Photos and clips outside projects are listed in `src/content/media.ts`. Own photos live in `public/assets/photos/`, stock in `public/assets/placeholders/`.
- `src/lib/media-credit.ts` prints the credit. A stock credit disappears when the file is overwritten. Swapping instructions: `docs/MEDIA_SWAP_GUIDE.md`.
- `public/assets/media/<name>.mp4` with `<name>.jpg` as poster. Under 3 MB, H.264, no audio.
- Every slot has a procedural shader fallback, so a missing file never shows an empty box.

## Copy

- English, plain, first person, a little dry. Short sentences. Run the `manusiakan` pass on anything visible.
- Vary how sentences open. Two in a row starting with “I” is one too many; let the work be the subject.
- Every number has a source in a repository, a syllabus or a scoreboard. If there is no source, there is no number.
- Credit teammates by name for work they did.
- Never publish: private emails, student numbers, open security findings, teammates’ personal data. The contact email is the one on the public GitHub profile.
- Personal lines come from what Evans has written in public (Instagram, LinkedIn). Don’t invent anecdotes.

## Code

- Next.js App Router, React 19, TypeScript strict, Tailwind 4 tokens in `src/app/globals.css`.
- Content lives in `src/content/*.ts` and is parsed by Zod at build time. Components never hold copy about projects.
- `src/components/hero/engine.ts` owns every Three.js object and exposes `mount → { destroy }`. React does not touch meshes.
- App logos are symbols in `public/assets/icons/tools.svg`, listed in `src/content/kit.ts`. No icon package, no hotlinks.
- Commits use Conventional Commits, without AI co-author or session trailers.
