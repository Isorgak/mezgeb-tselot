# Architecture and stack

Use stable Next.js App Router, React, strict TypeScript, CSS design tokens, Zod, Vitest and Playwright. Pin the compatible package versions with an npm lockfile when the app is scaffolded. Node 24.19.0 is the project baseline, matching the installed version. Use Next.js static export and Cloudflare Pages for the public read-only site. Generate detail paths with `generateStaticParams`, test trailing-slash URLs and 404 behavior, and prepare image sizes at build time. The public export needs no server application or database. [Next.js static export](https://nextjs.org/docs/app/guides/static-exports) · [Cloudflare Pages static Next.js guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)

| Planned path | Responsibility |
| --- | --- |
| `app/` | Home, library, category, prayer, novena/day, collection, book, resource, search, saved and information routes |
| `components/` | Shared layout, catalogue, resource views and accessible reader controls |
| `lib/content/` | Typed content repository and schema validation |
| `lib/search/` | Approved-only search projection with exact-title ranking and derived spelling normalization |
| `lib/storage/` | Asset resolution by stable key |
| `lib/preferences/` | Versioned device-local reading preferences and progress |
| `content/approved/`, `public/assets/` | Cleared public inputs only |
| `scripts/`, `tests/` | Import, validation, release, artifact audit and verification |
| `docs/` | Decisions, migration, release and acceptance records |

Use stable IDs, independent slugs and versioned revisions. Model language, rite, categories, related entries, collection membership, ordered safe text blocks and source page references independently. Model resource metadata separately from entry type. Novenas use reusable shared steps plus day-specific sequences, and books use sections with stable anchors. Keep private provenance and review evidence outside the public data projection. Validate referential integrity across the entire release.

Generate deterministic public inputs from approved records and assets. Build pages and search from those inputs and audit the output for unapproved files, content and routes. Keep canonical text intact while deriving NFC and editorially reviewed spelling variants for searching. Prefer static HTML, compact mobile lists, keyboard-accessible reading controls and minimal client JavaScript. Split large search indexes by need and lazy-load approved media. Future private publishing may use Workers and object storage after assessing needs and cost, behind the same content interfaces.
