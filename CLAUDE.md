# portoevans: project rules

Personal portfolio of Evans Kano. This file is the design system. It wins over any UI skill default. Decisions behind it are in `docs/BLUEPRINT.md`.

## Concept: “Isi Kepala” (inside my head)

Evans, as the mascot he drew himself, stands in the middle and the things he makes circle his head. Visitors grab them, spin them, throw them at him and open them. The first screen is for strangers arriving from Instagram, so it has to be understood in five seconds and fun in ten. It is never a CV.

Everything after it is one photo studio. Each project and each page stands on its own lit set: a painted seamless backdrop in a deep colour, one key lamp from the upper left, a coloured rim lamp, a floor that reflects, fine grain. Bright reading surfaces come in between.

Retired, do not bring back: Desqueeze, House lights, the fake notch, flat pastel bands, projects inside drawn devices, and imitation mini apps. Evans rejected all of them.

## The character and the photos

- The character is “vanvan”, the vector Evans drew for Bahasa Dugong. It is shown exactly as drawn: same shapes, same colours, same emblem. It moves in 2.5D because the original layers (pupils, lids, glasses, brows, hair, arms) sit at different depths. All expressions come from the original rig.
- Never model people, animals, food or anything organic from code primitives, in Blender or in Three.js. Evans rejected that look: it reads as plastic clip art.
- Three.js and shaders are for things that are geometric or optical and can look expensive: glass, metal, machined letters, a precision balance, the 30,247 seats of the GBK stadium. They always stand in the studio from `room.ts`, with real light, shadow and reflection.
- Never draw hardware. No laptop, phone, tablet, keyboard or notch in CSS, SVG or 3D. A recording is shown on an acrylic block, on a set, or full width.
- Never build an imitation of an app. Show the real one, filmed.
- Everything else is a sharp 2.5D artefact: original vectors inside clear acrylic, thin enamel pins, or real footage in a frame.
- Photos of Evans are shown whole, in a clean frame, at a size their resolution allows. No background removal, no retouching, no AI expressions.
- Photos taken by someone else never stand next to words about Evans’ own camera work. If he didn’t take it and it isn’t about him, it stays off the site.
- Photos of friends are published only when Evans supplied them for the site. Strip all metadata first, GPS above all.
- “Memories” on Home runs from newest to oldest, in groups by occasion (`groups` in `src/content/roll.ts`). The portrait in “Dipanggil Palopo” is not repeated there.
- Captions are labels: the name of the event or who is in the photo (“DnC OH Fasilkom UI 2026”, “Sekbid 3 Akt 70”). They never describe what the picture already shows, and never read like a CV. The school’s formal night is “Prom Night” in both languages, never “gala”.
- Where he stands as a picture (footer, loading, 404, errors) he is whole and has his shoes on a line. `tools/cast/stand.mjs` puts those files together from his own layers.

## Colour

- `src/lib/tones.ts` holds one tone per project and page: `deep` (the unlit corner), `mid` (the paint), `key` (lamp, lines, the one important button), `label` (coloured text, 4.5:1 on the brightest patch), `ink`.
- Text on a set is white, on the yellow first screen it is ink `#141414`. 4.5:1 or better, measured on the lit part.
- Sets have light in them: a pool, a falloff, a floor, grain at a few 8-bit steps. No neon, no glowing blobs, no purple-to-blue gradients.
- One theme, no dark-mode toggle.

## Type

- Inter Tight, self-hosted through `next/font`, weight 500 for display and 400 for text. Display is set tight, around `-0.045em`.
- Sentence case. No all-caps labels, no monospace, no numbered eyebrows, no stretched type.

## Layout and phones

- Phones are designed first, at 375 to 430px. Same scene, its own composition, and recordings cut separately in 4:5. Check them at 390×664 too: that is what Safari leaves of an iPhone while both its bars show.
- Nothing floats over content. The top bar scrolls away with the page, and phones open the same links in a full sheet.
- A vertical swipe scrolls the page wherever it starts, also on an object of the first screen. An object is taken by going sideways or by resting on it for a quarter of a second, judged by the touch’s own timestamps.
- Progress through a pinned scene is measured against `svh` boxes, never `window.innerHeight`, which changes while the address bar moves.
- A film may stand on the foot of its project’s name, never over it: the name stays readable at every window size.
- One very large thing per screen, then small calm text. Margins come from `--margin`.
- Every project opens inside this site first. Links to other sites are the second button.
- Only PutaranFile and Lumi Lite, both for Mac, have a download button. Everything else that installs says in plain words that it isn’t out yet (`soon` in `work.ts`). The build fails when another project gets a download link. Web apps keep their button.
- Media keeps its own proportions and is never cropped to fit a box.
- Targets are 44px or taller. Horizontal drags use `touch-action: pan-y` plus a non-passive `touchmove` once the axis is locked, so the page still scrolls and Safari doesn’t change its mind.

## Motion and sound

- The site is one camera. Going into a project flies into the screen that was tapped (`into`), coming back pulls out of it (`out`), and moving between pages slides sideways like switching apps (`left`, `right`). `Go` in `site.tsx` picks the direction, the movement lives in `pages.css`. Whatever a link should fly into carries `data-screen`.
- Home walks through five sets in one pinned room (`src/components/studio/show-engine.ts`): scrolling moves the visitor on, and so does a sideways swipe. The lamps go down between two sets and come up in the next colour.
- Every spring has a name in `feels`, `src/lib/spring.ts`. A throw uses `project` and `glide`, an edge uses `rubber`. Held things follow the finger 1:1.
- Scroll-linked movement in the DOM is CSS on a scroll timeline, holding still is `position: sticky`. Browsers without timelines get the same keyframes through `scrub.tsx`.
- Never move the page for the visitor. The one exception is a swipe or a button in the show and in the list of all work, which puts the page where they asked to be. On a touchpad one swipe is one project, however hard it is (`src/lib/steps.ts`).
- One physics model for every object on the first screen: springs, throws, collisions with the head. Objects always come home.
- Glass on the first screen bends the finished picture behind it, headline included. That is why the headline is copied into the scene glyph by glyph while the real `h1` stays in the page.
- `transform`, `opacity` and `clip-path` for the DOM. Entrance easing `cubic-bezier(.22,1,.36,1)`.
- `prefers-reduced-motion`: everything is there, nothing moves by itself.
- Without WebGL the same content works as plain DOM.
- The first load waits behind `curtain.tsx` until fonts, first pictures and 3D are ready. Anything else it should wait for goes through `hold` in `src/lib/ready.ts`. It stays until the question about the song is answered, but opens after 12 seconds at the latest and never comes back. Between pages `Go` shows `Waiting` only when the next page takes longer than a third of a second.
- Sound is off until the visitor turns it on, and nothing is downloaded before that. The API is `src/lib/sound.ts`.
- The loading screen asks whether to play a song, and that press starts it. No answer means silence, and a no is remembered for the visit. The song is “Grand Escape” by RADWIMPS from 3:50, 52 seconds before the choir at 4:43 (`song` in `site.ts`). It plays from their own YouTube upload (`song.tsx`): the player stands in the last strip of the page from the start, next to its play and pause button, and nowhere else. At least 200px each way. Never host the recording or hide the player.

## Languages

- Indonesian at `/`, English at `/en`. Addresses live in `src/lib/routes.ts`. Switching never reloads the page, and neither does the next link after it (`Go` and `SiteProvider` in `site.tsx`). Every visible string exists in both, written for each language rather than translated word by word.
- Run the `manusiakan` pass on anything visible.
- Indonesian is relaxed but spelled properly. On the front page, Cerita, Lomba and Alat, “nggak”, “buat”, “pakai”, “aja” and “bareng” are fine. Project pages keep “tidak”. No chat abbreviations, no swearing, no emoji, no comment-section voice. `warganetizer` in filtered mode helps find stiff lines; its rules about dropping capitals and full stops don’t apply here.

## Copy and privacy

- Plain, confident, short. Say what was built and what it does. Dry is fine, forced jokes are not.
- Every number has a source in a repository, a syllabus or a broadcast. No source, no number.
- Results live in one list, `results` in `src/content/esports.ts`, newest first, dated by month and year or by year. Ranks come from `ranks`: Juara 1, Juara 2, Juara 3, Top 10, Finalis, Semifinalis. Never “Runner-up” in Indonesian, never “(tim)” behind a rank.
- The page is called Lomba and covers every competition, esports is one of them. Keep it to the event, the result and the photo: no story about Spartan and Natraps, no explaining KOL or POR, no counting how often he won.
- “Karya” is not in the menu. The projects are on Home, and the full list is linked under them.
- Kosayu Olympic League (KOL) is POR, the sports week of SMA Kolese Santo Yusup. Evans played in 2023 and 2025. In 2024 he was on its committee, from OSIS TA 2024/2025, Sekbid 3 (Seni dan Budaya).
- Tools carry their real logos, cut from the app’s own icon or the maker’s official account (`public/assets/icons/`). No redrawn marks, no names standing in for a logo.
- Alat shows names only, no line about what each thing is for. The languages are listed as “di proyek saya”. The site doesn’t mention vibe coding and doesn’t claim he has mastered them.
- Credit teammates by name for work they did.
- Evans is from Palopo, South Sulawesi. Malang is where the senior high was.
- Instagram is `@evanskano` only. Never mention another account.
- Never publish school grades, phone numbers, student numbers, private emails or teammates’ personal data.
- In-game names: “Vans.” in 2023, “Atychi’s Vow” in 2025.

## Media

- No AI-generated video or photos anywhere on the site. Evans removed the Google Flow clips on 25 December 2026. An empty slot gets a real photo or type, never a generated stand-in.
- Product recordings live in `public/assets/rekaman/`: `<slug>-wide.mp4` (16:9), `<slug>-tall.mp4` (4:5, its own cut for phones), posters, stills. They are filmed from the real apps with sample data and listed in `src/content/recordings.ts`.
- Raw material stays out of git: `referensimotionsites/`, `references/`, `inbox/`, `public/assets/inbox/`, `public/assets/staging/`.
- Files in `inbox/perlu-info/` named `PRIVAT` never go on the site.
- Recordings use dummy folders and sample data only.
- Every `<video>` has `muted`, `playsInline`, a poster and `preload="metadata"`.
- YouTube goes through `src/lib/youtube.ts`: one fresh no-cookie iframe per tap. A final starts at `start` in `finals`, a fight Evans’ own hero is in, never at a loading screen or a draft. Drafts and results are moments to jump to.

## Code

- Next.js App Router, React 19, TypeScript strict, Tailwind 4 tokens in `src/app/globals.css`.
- Content lives in `src/content/*.ts` and is parsed by Zod at build time. Client components take it as props and only `import type` from there.
- A mascot is drawn from many layers. Their order is fixed with `renderOrder`, never left to distance. They appear together, and a scene waits for them (`draw` returns the promise) before it opens.
- Nothing works out of sight: rooms stop drawing and pause their films through `room.sleep`, the first screen through `rest`. Before a room opens it is cut to size, waits for what is still loading, then `room.warm()` draws everything once, so nothing reaches the graphics card in the middle of a scroll.
- Engines own every Three.js object and expose `mount → { destroy }`. React does not touch meshes. They are imported when the visitor comes near.
- `src/components/studio/room.ts` is the studio every 3D scene below the first screen stands in: lamps, backdrop, reflection, shadow, grain, pointer, adaptive resolution. `block.ts` is glass and the acrylic block with a film in it. `gbk.ts` is the GBK building, with the measurements titiket.com uses; seats never float without it. The one exception is Cerita (`pages/trip-engine.ts`): it needs a horizon, a moving sun and a camera that travels.
- `src/components/lit.tsx` and `src/app/lit.css` are the same light in plain CSS, for everything that is DOM.
- `src/components/pages/` holds one component per page, used by both languages, with its styles next to it. What every page shares stays in `src/app/pages.css`.
- `src/components/head/`: the first screen. `scene.ts` (loop, physics, reactions), `things.ts` (the eight objects), `glass.ts` (studio light and refraction), `art.ts` (vector layers), `stage.tsx` (words and buttons).
- `tools/cast/build.mjs` splits the mascot vectors into `public/assets/cast/*.json`. It measures and removes, it never redraws.
- No GLB files.
- Work happens on `redesign-v2`. `main` is live and changes only after Evans approves.
- Conventional Commits, without AI co-author or session trailers.
