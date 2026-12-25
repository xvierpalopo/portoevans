# portoevans

My portfolio. The things I make circle my head, and you can throw them at it.

![“If you need a specialist, look elsewhere.” above a cartoon Evans with eight objects around his head](public/opengraph-image.jpg)

Grab an object and throw it, or tap it to see what it is. Indonesian lives at `/`, English at `/en`, and switching doesn’t reload the page. With reduced motion everything stands still and complete, and without WebGL it becomes a plain page.

Below that the site is one photo studio. Each project stands on its own lit set, filmed from the real app. The stadium in front of titiket.com is made of all 30,247 seats, at the positions the app itself uses. There is a precision balance that weighs the AI degree against computer science at Universitas Indonesia, and a word in steel that turns around to become another one.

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
- `src/components/studio/` is the studio: one room with a key lamp, a rim lamp, a curved backdrop and a floor that reflects. Everything 3D below the first screen stands in it.
- `src/content/recordings.ts` lists the films of the products, with a separate cut for phones.
- `src/lib/sound.ts` runs the song and the small effects behind one button. It is off until you tap it. The song plays from the artist’s own YouTube upload.
- `tools/cast/build.mjs` splits the mascot files into layers. It never redraws them.
- `tools/bed/build.mjs` writes every sound effect from scratch, so there is no licence to clear. It also wrote the music the site used before the song.
- `src/components/roll/` is the strip of photos: throw it, open one, pull it down to close.

The mascots come from my own projects: vanvan and the dugong from Bahasa Dugong, Handy from ToolMate, which I built with Jessica Mayta, Grivinie Gwynneth and Farabi Azzam.
