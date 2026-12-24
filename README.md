# portoevans

My portfolio. The things I make circle my head, and you can throw them at it.

![“If you need a specialist, look elsewhere.” above a cartoon Evans with eight objects around his head](public/opengraph-image.jpg)

Grab an object and throw it, or tap it to see what it is. Indonesian lives at `/`, English at `/en`, and switching doesn’t reload the page. With reduced motion the objects stand in a grid, and without WebGL they become a plain list.

Below that, eight of the nine projects can be tried on their own page: drop a photo on PutaranFile’s ring, pick a cinema seat with titiket.com’s own scores, bargain with CustomFlow. There is also a page that compares the AI and computer science degrees at Universitas Indonesia, taken from both curriculum guides.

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

## How it works

- `src/components/head/scene.ts` runs the loop: springs, throws, collisions with the head, and what the face does about them.
- `src/components/head/art.ts` stacks the mascot’s original vector layers at different depths, redrawn at the screen’s own resolution.
- `src/components/head/glass.ts` bends the picture behind each piece of glass, one wavelength at a time.
- `src/components/head/things.ts` builds the eight objects.
- `src/content/` holds every word in both languages, checked by Zod during the build.
- `src/components/demos/` holds the demos. Recreations and simulations are labelled as such.
- `src/lib/sound.ts` runs the music and the small effects behind one button. It is off until you tap it.
- `tools/cast/build.mjs` splits the mascot files into layers. It never redraws them.
- `tools/bed/build.mjs` writes the background music from scratch, so there is no licence to clear. The melody over it is played live and never repeats exactly.
- `src/components/dive.tsx` puts each project inside a device on the front page and moves the camera into it as you scroll.

The mascots come from my own projects: vanvan and the dugong from Bahasa Dugong, Handy from ToolMate, which I built with Jessica Mayta, Grivinie Gwynneth and Farabi Azzam.
