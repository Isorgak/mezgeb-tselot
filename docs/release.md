# Testing, Git and Cloudflare release

## Git handoff

Use the existing checkout and configured origin. Before the first owner commit, rerun `git ls-remote --symref origin` and `git status --short --ignored`. If remote history appears, reconcile with it before the first push. Stage reviewed paths explicitly and examine `git diff --cached --name-only` and `git diff --cached`. Ignore rules protect default staging of the legacy prototype and known private paths. Keep new private content outside the repository and review every staged asset. The owner controls commits, pushes, repository visibility and Cloudflare integration.

## Planned automated checks

- CI on pull requests should install from the lockfile, lint, typecheck, validate release inputs, run Vitest, export and audit `out/`, then run Playwright against the served export.
- Test malformed or duplicate IDs and slugs, missing references, unsafe URLs, unapproved content and oversized assets. Make the gate fail closed and verify that draft items and synthetic fixtures are absent from output and search.
- Verify direct routes, reload, unknown-route 404s, resources, zoom, keyboard/focus, contrast, Ethiopic glyphs, mobile layouts down to 320px, and persistence and reset of local preferences. Check mobile Safari and Android Chrome before acceptance.
- Record emitted file counts, largest files and actual mobile loading measurements. Exercise the catalogue with a large local synthetic set as it grows.

## Planned Pages settings

| Setting | Value |
| --- | --- |
| Source | Owner-approved GitHub repository |
| Production branch | `main` |
| Build root | Repository root |
| Preset | Next.js (Static HTML Export) |
| Build command | `npm run build`, with release validation and artifact audit integrated before launch |
| Output directory | `out` |
| Node | `24.19.0` via `.node-version` |
| Canonical origin | Owner-provided HTTPS URL before indexing |

After owner acceptance, import the GitHub repository in Workers & Pages, enter the settings above, and review automatic build settings so pushes and previews follow the owner's release process. Keep private reviews local. Use the assigned Pages URL or verified custom domain to check HTTPS, direct links, 404s, sharing metadata, fonts, headers and approved downloads. The Pages free plan currently allows 500 builds per month, 20,000 files, and 25 MiB per file. Track actual export size and review storage options for larger cleared media. [Cloudflare static deployment guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/) · [Build image](https://developers.cloudflare.com/pages/configuration/build-image/) · [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

For rollback, the owner can select a retained known-good production deployment in Pages, verify it at the production URL, and reconcile Git with the restored content before the next release. Keep the approved release manifest and source revision for rebuilds.
