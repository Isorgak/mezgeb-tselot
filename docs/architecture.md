# Architecture and release inputs

The public application is a static HTML, CSS and JavaScript site. It reuses the existing catalogue and guided Novena readers through their hash routes. The Python standard-library builder assembles the application and public dataset into `out/index.html`. Explicitly approved media is copied as separate files under `out/assets/`. A Cloudflare Pages deployment needs no server application, npm install, Python packages or runtime credentials.

## Content contract

`content/approved/library.json` contains the schema version, Tigrinya primary language, categories, collections, entries and an asset manifest. It currently has categories and zero approved entries, collections or assets. The catalogue provides the empty state from those counts.

Content and collection entries require `editorialStatus: "approved"` and `rightsStatus: "cleared"`. Preserve stable IDs, type, category and collection associations, source attribution, nested prayer references and ordered text blocks. The Novena reader uses the configured step and block lists, with shared text and per-day overrides. Retain historical IDs when publishing cleared records so existing hash routes can resolve. The private reader also uses these IDs for device-local favorites and progress.

To publish a reviewed file, copy only the cleared version to `content/approved/assets/`, use its filename in the release record, and add a matching manifest item with both approval statuses and the file’s SHA-256. The build checks file paths, the asset allowlist, checksums and the Pages per-file size limit. It reads and emits only referenced assets. Keep editorial evidence, source copies, provisional cover transcription and permissions correspondence in private storage. A successful build confirms the manifest contract. The owner determines whether the underlying rights and editorial claims are accurate before staging public files.

## Private review

`private/review/` holds the previous local app with the original and expanded source materials. It is absent from the public clone and build. The local content manager remains available only in that review app. The public browser uses local storage for reader preferences, bookmarks and progress.

Next.js was proposed in MTP-00. The implemented release path uses the existing static reader to avoid a framework migration during repository separation. Reassess framework and storage choices when route-level indexing, public catalogue size or private editorial workflow warrants it.
