# MT-UIUX-02 implementation and acceptance

The public prayer library now uses an ivory, burgundy and gold design with a dark theme, an editorial home, grouped library navigation and dedicated reading surfaces. Tigrinya remains the primary language. The existing static build, approved catalogue, sacred artwork and hash URLs carry through the redesign.

## Public pages

| Page | Changes |
| --- | --- |
| Home | Approved artwork and the published Mary, Untier of Knots collection, direct entry to the guided Novena and book, links to published categories, and device-local resume actions. |
| Library and search | Grouped catalogue categories, separate search destination, safe title highlighting, category, format and language filters, sorting, result counts, progressive results and shareable submitted searches. |
| Collections and resources | Existing routes and approved content continue through the shared shell and component styles. Resource playback and previews appear for the supported published file types. |
| Novena | Overview, original history, preparation, sources, continuous reading and guided mode. Guided mode supports step selection, previous and next steps, day selection, explicit completion, resume and confirmed reset. |
| Prayer book | Complete reading view, searchable contents, chapter URLs, previous and next chapter, last chapter, book saves and chapter bookmarks. |
| Reader and saved items | Adjustable text size and line spacing, focus mode, sharing, print styling, saved works and chapter bookmarks. A confirmed reset clears device-local reading data. |

The shared shell provides collapsible desktop navigation, bottom navigation on compact screens, a global search entry point, local theme selection and common focus styles. The redesign uses inline SVG icons, semantic color tokens, shared reader tools, result rows, collection cards and the existing approved-media resolver. The reference Markdown file contained only “Preview:”, so the two HTML references and supplied screenshots provided the design details.

## Changed files

| File | Role |
| --- | --- |
| `build.py` | Includes the shared design CSS and JavaScript in the single-page build. |
| `site/template.html` | App shell, routing integration, and per-route title and navigation state. |
| `site/design.css` | Shared theme tokens, layouts, responsive navigation, focus and print styles. |
| `site/design.js` | Shell, icons, homepage, book reader, settings and device data controls. |
| `site/catalogue.js` | Grouped catalogue, search, filters, results and saved chapter integration. |
| `site/novena.js` | Guided navigation, completion, reset and source access. |
| `docs/ui-modernization.md` | Verification record, rollout and acceptance. |

## Before-and-after screenshots

Local screenshots are filed under `test-results/before/` and `test-results/after/`. Each directory contains `desktop.png` at 1440 × 1050, `mobile.png` at 390 × 844, `reader.png` at 1440 × 1050 and `mobile-reader.png` at 390 × 844. The after directory also includes `desktop-dark.png`. The baseline was captured from the original static build at revision `30b2f3c`. Screenshot files and the local browser verification script are outside publish output.

## Content preservation

- The approved JSON and artwork are byte-for-byte unchanged. The manifest SHA-256 is `46AA1EE8B2C6A2FEF8E1029E5ECCF0C647674E9A4C0F8B03E8B40B89FFC5678C`. The build separately verifies the artwork checksum.
- Browser comparisons matched the ordered paragraph text of all 72 guided steps and all 186 book blocks against the baseline, including Day 9. The released catalogue still has one Novena, one book and one collection.
- The output contains `index.html` and the manifest-approved artwork. It contains no prototype catalogue, source PDF, DOCX or draft.

## Functional tests

- Eight automated build tests passed with Python 3.14.6 and Node 24.19.0. They cover deterministic builds, private-file exclusion, approval status, ID references, executable-script escaping, safe link schemes, asset checksums and stale outputs.
- Local Chrome exercised all nine days and all 72 direct step URLs, resume after reload, explicit completion and confirmed reset, book deep links and chapter bookmarks, saving and removing a work, search and hostile-looking input, Back and Forward, font enlargement, focus mode and Escape, and dark theme activation. No uncaught runtime exceptions occurred.
- The static production build passed and emitted two files totaling 188,329 bytes before transfer compression. Cloudflare Pages compatibility follows the existing two-file static build contract. Preview deployment remains an owner acceptance item.

## Responsive checks

Chrome checked Home, Library, Search, Saved, Collections, a complete book and a guided step at 320, 375, 390, 430, 768, 820, 1024, 1280, 1440 and 1920 CSS pixels. None showed page-level horizontal overflow. Visual evidence covers desktop and mobile layouts in the captured screenshots. The reader also passed a 2× Chrome DevTools page-scale check at a 640 CSS pixel layout width.

## Accessibility checks

The frontend includes semantic navigation landmarks, labeled controls, visible focus, a skip link, keyboard search access, focus mode exit via Escape, and text or checkmark indicators for selection and completion. Chrome verified enlargement and focus-mode toggling. Full keyboard traversal, browser UI zoom, screen-reader testing, contrast across all states, physical devices and a WCAG 2.2 AA audit remain open.

## Performance checks

In a single headless Chrome desktop run against the local HTTP server, with no network or CPU throttling, Home recorded LCP of 140 ms and CLS of 0. This is a loopback smoke measurement. Lighthouse, mobile throttling, production hosting and field INP were not measured. The redesign uses system font fallbacks and requires no font service or runtime package. The full approved text is still bundled into one HTML document. Scale testing and a split search index would be needed before estimating performance for a large catalogue.

## Security and privacy checks

The builder continues to require approved, rights-cleared records and manifests, and tests verify that private review files and unlisted assets are excluded. Search input is escaped before rendering and exercised with HTML-like input in Chrome. Save, progress, chapter and theme actions write to local browser storage; the application has no analytics or account service. Storage access is guarded to keep controls usable during the current session if persistence fails.

## Outstanding work

- The current catalogue lacks published standalone translations, media, seasonal schedules and archival facsimiles. A localized interface switch, parallel translations, a standalone Rosary, YouTube integration and a manuscript comparison reader are outstanding. The existing Novena still includes its approved Rosary steps.
- The implementation groups categories already present in the catalogue and preserves their IDs. The full proposed taxonomy, multi-category associations, topic and intention filters, configurable daily recommendations, and specialized views for unpublished content depend on future catalogue work.
- Offline downloads, service-worker updates and offline availability indicators remain outstanding. The app uses local preferences and a static HTML build, with no claim of an offline installation.
- The site still uses hash routes. Individual works have contextual browser titles and direct links, while route-level prerendering, canonical and social metadata, and sitemap generation remain open.
- The footer describes the project and local privacy. A public contact and correction destination still needs an owner-provided address or URL.
- Firefox, Edge and Safari were not exercised. Additional review should include screen readers, browser zoom, printing, slow-network Lighthouse runs and a hosted preview.

## Rollback and owner acceptance

The baseline revision is `30b2f3c`. For a local comparison or rollback build, build that revision in a separate checkout so current changes and personal browser state can be preserved. For a production rollback, the owner can restore the last accepted static artifact through the existing Cloudflare Pages release process. This work was not committed, pushed or deployed.

- [ ] Review the desktop, tablet and mobile appearance in light and dark themes.
- [ ] Approve the interface wording and sacred artwork treatment with a native-language reviewer.
- [ ] Confirm the Novena, Day 9, prayer book, sources and sharing on the hosted preview.
- [ ] Complete the accessibility, cross-browser and performance checks listed above.
- [ ] Decide which outstanding features are prerequisites for public release.
- [ ] Review the changed paths and approve the release.

