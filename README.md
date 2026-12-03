# Mezgeb Tselot Pro | መዝገብ ጸሎት

Mezgeb Tselot is a free, Tigrinya-first Catholic digital prayer and spiritual library with particular attention to Eritrean Catholic and Ge’ez heritage. The library is designed for many independent prayers, novenas, books, and spiritual resources including audio, PDF, and Word documents.

**Status.** MTP-00 establishes the project and release conventions. The extracted V2 application is a private local prototype. A production application and deployable artifact are planned for MTP-01.

## Documentation

- [Repository and environment inspection](docs/inspection.md)
- [Stack and architecture](docs/architecture.md)
- [Development roadmap](docs/roadmap.md)
- [Content review and migration](docs/content-review.md)
- [MT-NOVENA-01 source map and local review](docs/novena-restoration.md)
- [Testing, Git and Cloudflare release](docs/release.md)
- [Development instructions for contributors and agents](AGENTS.md)

## Local review on Windows

Use the checked-in documentation and the existing private V2 files in the project directory. With Python 3 installed, open the supplied `index.html` directly or run the following from the repository root for a stable local browser origin.

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/` and press Ctrl+C in the terminal when finished. Run `python build.py` to rebuild the local review page. The generated HTML embeds the review-only materials.

The future Node app will use the version in `.node-version`. After MTP-01 adds the package manifest and lockfile, the intended local workflow is `npm ci`, `npm run dev`, and `npm run build`. V2 requires no npm packages.

## Original V2 reference

The supplied archive preserves the original README. Its instructions and historical verification claims are retained below for reference. Follow the loopback-only review instructions above.

# መዝገብ ጸሎት — Mezgeb Tselot V2

A general-purpose Eritrean Catholic digital prayer and spiritual library. This standalone prototype is not a public deployment. Mary, Undoer of Knots is the first collection, not the website's identity.

## Run
Open `index.html` in a modern browser. For stable browser storage during development, use `python -m http.server 8080` from this folder and open `http://localhost:8080/`. `python build.py` regenerates the standalone page from template.html, catalogue.css, catalogue.js, content.json, and resources. No external runtime dependencies are needed. Do not host this draft publicly before editorial and permission checks.

## Included
- Eight catalogue entries: one nine-day novena, four individual prayers, one full-book reader, two source documents (original PDF, editable DOCX). The Tigrinya content is carried forward from V1; display labels distinguish otherwise generic titles. Empty categories are intentionally not fabricated.
- Home/all-items list, category counts, format filters, search, sort, collections, resource reader, favorites, prayer progress, font size, dark mode, print.
- Local content manager (footer): create a collection, add text or upload PDF, DOCX, audio, video, image, or generic file up to 25 MB; add an external HTTP(S) link. Assign a category and optional related collection/prayer. Local-only drafts use IndexedDB; favorites and progress use localStorage. This is not authenticated admin access or shared publishing. Local storage can be cleared by browser settings; not a durable archival backup. Local collections and media cannot be published or synced. PDF inline viewing depends on browser support; DOCX download does not convert text automatically.
- Source document and editable transcription are included as original bytes. Original cover small image text is not transcribed. All religious texts and references require human review and publication rights confirmation.

## Codex implementation proposal — professional V3
Keep this separate from Mezgeb Mezmur. Use this prototype as UX reference, not production security architecture. Start with public read-only Next.js/TypeScript routes, content collections, and separate resource records. Choose storage/database after estimating file volume, bandwidth, moderation and budget. Avoid embedding all files and all text in a single production page. Use pagination, lazy loading, indexed search, static/SSR public pages, and CDN/object storage with range requests for media and PDFs.

Data model:
- Collection: id, slug, title, alternate titles, description, cover asset, language, tradition/rite, category IDs, ordered child entry IDs, editorial status, source, rights metadata.
- Entry: id, slug, type, title, alternate title/transliteration, language, categories, tags, text blocks, collection relations, resource relations, review state, version, source page references.
- Novena: common ordered prayer steps, day-specific overrides, day count, reusable prayer references. Do not add missing prayers or silently change biblical references.
- Book/Bible: hierarchical sections/chapters/verses with stable anchors; preserve the exact approved translation. Bible is a dedicated reader type, not just an upload.
- Resource: id, file name, MIME type, size, checksum, storage key, captions/transcripts, accessibility description, related entities, provenance, rights, publication status. File types are independent of thematic categories; support multiple categories and relations per record.
- Editorial version, audit history, permissions, private draft/public release separation, import jobs and backups.

Phases:
1. Scalable public catalogue and reusable readers. Home defaults to all items with category/type filters, optional prayer-only tab, list/grid, search and pagination. Preserve V1 prayer behavior, bookmarks, mobile ergonomics; use semantic links for shareable URLs. Do not show empty categories as available content.
2. Private CMS with server-authorized Admin/Editor/Reviewer roles, collections, tags, upload and metadata, preview, revision history, draft/review/approve/publish/withdraw. Validate MIME and signatures, scan files, block unsafe content, enforce size limits, sanitize imported content and keep uploads private until approved.
3. Ingestion: preserve original PDF/DOCX, extract Unicode text first, OCR only if needed, proofread Tigrinya/Ge'ez, link source pages and versions, review side-by-side, deduplicate; don't overwrite canonical text. Import media and create accessible playback.
4. Bible, daily prayer, liturgical calendar, guided Rosary, offline PWA and audio; content only from verified, licensed sources. Optional accounts later; praying remains free without login. Private prayer intentions should stay on device by default.

Acceptance: no single devotion owns home; independent content can appear across formats/categories; no public editing; file imports are not automatically published; search supports titles, text and Ethiopic spelling variants; responsive layout, no fake entries, accessible keyboard and reading controls; tests for authorization, upload safety, versioning, and backup restore before production.

Prototype verification: Chromium isolated rendering passed catalogue count, filters, search, collection detail, all nine day views, dark mode, manager field switching, and mobile width. Embedded documents match source bytes. Environment blocks normal URL/file navigation and persistent storage, so actual file download, browser PDF rendering, route navigation and IndexedDB persistence need local acceptance testing.
