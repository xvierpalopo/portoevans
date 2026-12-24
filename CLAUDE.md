# portoevans: project rules

Personal portfolio of Evans Kano. This file is the design system. It wins over any UI skill default. Decisions behind it are in `docs/BLUEPRINT.md`.

## Concept: “Isi Kepala” (inside my head)

Evans, as the mascot he drew himself, stands in the middle and the things he makes circle his head. Visitors grab them, spin them, throw them at him and open them. The first screen is for strangers arriving from Instagram, so it has to be understood in five seconds and fun in ten. It is never a CV.

The earlier concepts (Desqueeze, House lights, the fake notch) are retired. Do not bring back their layout, colours, ribbon, drum or notch.

## The character and the photos

- The character is “vanvan”, the vector Evans drew for Bahasa Dugong. It is shown exactly as drawn: same shapes, same colours, same emblem. It moves in 2.5D because the original layers (pupils, lids, glasses, brows, hair, arms) sit at different depths. All expressions come from the original rig.
- Never model people, animals, food or anything organic from code primitives, in Blender or in Three.js. Evans rejected that look: it reads as plastic clip art.
- Three.js and shaders are for things that are geometric or optical and can look expensive: the PutaranFile glass ring, the Lumi Lite liquid glass pill, the titiket seats.
- Everything else is a sharp 2.5D artefact: original vectors inside clear acrylic, thin enamel pins, or real footage in a frame.
- Photos of Evans are shown whole, in a clean frame, at a size their resolution allows. No background removal, no retouching, no AI expressions.
- Photos taken by someone else never stand next to words about Evans’ own camera work. If he didn’t take it and it isn’t about him, it stays off the site.
- Photos of friends are published only when Evans supplied them for the site. Strip all metadata first, GPS above all.

## Colour

- The first screen is jacket yellow `#FFD21F`. When an object is held or opened, the ground changes to that object’s colour. Object colours live in `src/content/objects.ts`.
- Text is always ink `#141414` on those grounds, at 4.5:1 or better. White is for reading surfaces inside pages.
- Flat grounds only: no gradients, no glow, no texture. One theme, no dark-mode toggle.

## Type

- Inter Tight, self-hosted through `next/font`, weight 500 for display and 400 for text. Display is set tight, around `-0.045em`.
- Sentence case. No all-caps labels, no monospace, no numbered eyebrows, no stretched type.

## Layout and phones

- Phones are designed first, at 375 to 430px. Same scene, its own composition.
- Nothing floats over content. The top bar scrolls away with the page, and phones open the same links in a full sheet.
- The page scrolls from anywhere on the first screen. Only a finger exactly on an object holds it still.
- Under the first screen come flat full-width bands, one colour per project, with white bands for reading.
- Every project opens inside this site first. Links to other sites are the second button.
- Only PutaranFile and Lumi Lite, both for Mac, have a download button. Everything else that installs says in plain words that it isn’t out yet (`soon` in `work.ts`). The build fails when another project gets a download link. Web apps keep their button.
- Media keeps its own proportions and is never cropped to fit a box.
- Targets are 44px or taller. Horizontal drags use `touch-action: pan-y` so the page still scrolls.

## Motion and sound

- The site is one camera. Going into a project flies into the screen that was tapped (`into`), coming back pulls out of it (`out`), and moving between pages slides sideways like switching apps (`left`, `right`). `Go` in `site.tsx` picks the direction, the movement lives in `pages.css`.
- On the front page every project starts inside a device with the visitor’s own screen proportions, and the camera moves in until the frame has left the view: `src/components/dive.tsx`. The section is the real thing the whole way, never a picture of it.
- Whatever a link should fly into carries `data-screen`.
- Scroll-linked movement is CSS on a scroll timeline, holding still is `position: sticky`. Never move the page for the visitor. Browsers without timelines get the same keyframes through `scrub.tsx`.
- One physics model for every object: springs, throws, collisions with the head. Objects always come home.
- Glass bends the finished picture behind it, headline included. That is why the headline is copied into the scene glyph by glyph while the real `h1` stays in the page.
- `transform` and `opacity` for the DOM. Entrance easing `cubic-bezier(.22,1,.36,1)`.
- `prefers-reduced-motion`: objects stand in a tidy grid and nothing moves by itself.
- Without WebGL the same list of objects works as plain buttons.
- Sound is off until the visitor turns it on.

## Languages

- Indonesian at `/`, English at `/en`. Addresses live in `src/lib/routes.ts`. Switching never reloads the page. Every visible string exists in both, written for each language rather than translated word by word.
- Run the `manusiakan` pass on anything visible.
- Indonesian is relaxed but spelled properly. On the front page, Cerita, Esports and Alat, “nggak”, “buat”, “pakai”, “aja” and “bareng” are fine. Project pages keep “tidak”. No chat abbreviations, no swearing, no emoji, no comment-section voice. `warganetizer` in filtered mode helps find stiff lines; its rules about dropping capitals and full stops don’t apply here.

## Copy and privacy

- Plain, confident, short. Say what was built and what it does. Dry is fine, forced jokes are not.
- Every number has a source in a repository, a syllabus or a broadcast. No source, no number.
- Results live in one list, `results` in `src/content/esports.ts`, newest first, dated by month and year or by year. Ranks come from `ranks`: Juara 1, Juara 2, Juara 3, Top 10, Finalis, Semifinalis. Never “Runner-up” in Indonesian.
- Kosayu Olympic League (KOL) is POR, the sports week of SMA Kolese Santo Yusup.
- Credit teammates by name for work they did.
- Evans is from Palopo, South Sulawesi. Malang is where the senior high was.
- Instagram is `@evanskano` only. Never mention another account.
- Never publish school grades, phone numbers, student numbers, private emails or teammates’ personal data.
- In-game names: “Vans.” in 2023, “Atychi’s Vow” in 2025.

## Media

- No AI-generated video or photos anywhere on the site. Evans removed the Google Flow clips on 25 December 2026. An empty slot gets a real photo or type, never a generated stand-in.
- Screen recordings of Lumi Lite and PutaranFile are Evans’ own. Dropping one into `inbox/rekaman/` and running `npm run rekaman` puts it in the laptop on its project page. Without one nothing is missing.
- Raw material stays out of git: `referensimotionsites/`, `references/`, `inbox/`, `public/assets/inbox/`, `public/assets/staging/`.
- Files in `inbox/perlu-info/` named `PRIVAT` never go on the site.
- Demo recordings use dummy folders and sample data only. A replica or a simulation says so in the note under it.
- Every `<video>` has `muted`, `playsInline`, a poster and `preload="metadata"`.
- YouTube goes through `src/lib/youtube.ts`: one fresh no-cookie iframe per tap.

## Code

- Next.js App Router, React 19, TypeScript strict, Tailwind 4 tokens in `src/app/globals.css`.
- Content lives in `src/content/*.ts` and is parsed by Zod at build time. Client components take it as props and only `import type` from there.
- The engine owns every Three.js object and exposes `mount → { destroy }`. React does not touch meshes.
- `src/components/pages/` holds one component per page, used by both languages. `src/components/demos/` holds what people can play with.
- `src/components/head/`: `scene.ts` (loop, physics, reactions), `things.ts` (the eight objects), `glass.ts` (studio light and refraction), `art.ts` (vector layers), `stage.tsx` (words and buttons).
- Page styles sit next to their page in `src/components/pages/*.css`. What every page shares stays in `src/app/pages.css`.
- `tools/cast/build.mjs` splits the mascot vectors into `public/assets/cast/*.json`. It measures and removes, it never redraws.
- No GLB files.
- Work happens on `redesign-v2`. `main` is live and changes only after Evans approves.
- Conventional Commits, without AI co-author or session trailers.
