# Plan

## Data contract

`src/content/schema.ts` defines Zod schemas. Each content file calls `schema.parse()` when it loads, so a wrong field fails `next build`.

- `Project`: slug, title, tagline, role, year, status, stack, links, media, context, system[], proof[], lessons, team?
- `Course`: code, name, credits, difficulty, workload, covers, transfers, honest, evidence?
- `Honor`, `Proof`, `Certification`, `Leadership`
- `UsesGroup`, `NowItem`

## Milestones

1. Content: schemas and all data files, checked against repositories and syllabi.
2. Hero: engine (path, ribbon pose, grid pose, shaders, video lifecycle), React wrapper, reduced-motion and no-WebGL fallback.
3. Pages: home, `/work/[slug]`, `/notes`, `/honors`, `/uses`, `/now`, 404.
4. Polish: metadata, Open Graph image, sitemap, robots, favicon.
5. Gate: `tsc --noEmit`, `next build`, browser sweep at 1440×900 and 390×844.

## Decisions

- Static output. No database, no API routes, no analytics.
- Three.js directly, without react-three-fiber: one scene, one engine file, smaller bundle.
- CSS and IntersectionObserver handle page motion, so there is no animation library.
- English UI, because the readers are recruiters, competition judges and graduate programmes.
