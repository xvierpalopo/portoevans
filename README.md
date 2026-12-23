# portoevans

My portfolio: eight projects from my first semester studying Artificial Intelligence at Universitas Indonesia, and the video side of what I do.

![The opening screen: “I build AI software and make films” above a curved ribbon of projects](src/app/opengraph-image.jpg)

On a larger screen the page opens with a 3D ribbon of moving project clips. As you scroll, the ribbon sweeps past the camera and each clip peels off into a grid of links. On a phone the same projects sit on a drum you spin with your thumb, drawn in plain WebGL, and the 3D library is never downloaded. Three of the projects have a small working demo on the home page.

## Pages

| Route | What’s there |
| --- | --- |
| `/` | Eight projects, the Artfest 2025 teaser, results, two esports finals with playable moments, tools |
| `/work/[slug]` | A case study per project: context, how it works, measurements, what’s still rough |
| `/notes` | Reviews of my first-semester courses and what transfers to real code |
| `/honors` | Competition results, both grand finals on video, benchmarks, certificates |
| `/uses` | Hardware, camera, agents and tools |
| `/now` | What I’m building and entering next |

## Run it

You need Node 20.9 or newer.

```bash
npm install
npm run dev
```

Before pushing:

```bash
npm run typecheck
npm run build
```

Set `NEXT_PUBLIC_SITE_URL` to the public address so the sitemap and social images use it. On Vercel the production domain is picked up without it.

## How the hero works

- `src/components/hero/ribbon-path.ts` draws one curve around the viewer.
- `src/components/hero/engine.ts` bends eight planes along that curve, plays the nearest videos and moves each card into its slot. It owns every Three.js object and releases them when you leave the page.
- The slots are ordinary links in a CSS grid. The scene measures them, so the layout lives in CSS and the links work with a keyboard or a screen reader.
- If you prefer reduced motion, or WebGL isn’t available, you get the same grid with still images and the 3D code does nothing.

## Editing content

Everything you read on the site is in `src/content/`. Zod checks each file, so a missing field stops the build. Project clips go in `public/assets/media/` as `name.mp4` with a `name.jpg` poster. Every other photo and clip is listed in [docs/MEDIA_SWAP_GUIDE.md](docs/MEDIA_SWAP_GUIDE.md), and you can replace one by overwriting its file.

Design rules are in [CLAUDE.md](CLAUDE.md). Research and asset notes are in [docs/](docs/).

## Credits

The ribbon idea started from Vante, a free template on motionsites.ai. The code here is written from scratch. Five studio clips were generated with Google Flow. Three photos and one clip are free stock from Unsplash and Pexels. The site labels both. The Shanghai photos, the trophies and every product screen are mine.

ToolMate was built with Jessica Mayta, Grivinie Gwynneth and Farabi Azzam. Type is Schibsted Grotesk, under the SIL Open Font License.
