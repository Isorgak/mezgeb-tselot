# Development roadmap

| Phase | Deliverable | Acceptance |
| --- | --- | --- |
| MTP-00 | Baseline inspection, Git hygiene, architecture, documentation and release plan | Existing baseline recoverable, connection inspected and draft files excluded from default staging |
| MTP-GIT-01 | Separate local review from the public static application | Clean checkout builds and tests using the approved manifest, with an empty library until content clearance |
| MTP-01A | Refine the existing static Tigrinya-first app and its public content contract | Unrelated test records exercise catalogue and routes, and release validation covers approved assets |
| MTP-01B | Prayer, book, novena and resource readers with local bookmarks and progress | Stable direct URLs, all nine original days privately mapped, exact-text comparison, accessible controls and working links for approved assets |
| MTP-01C | Release audit, CI, Cloudflare configuration integration, accessibility, SEO and performance | Clean reproducible build, CI and export audit pass, owner clears public materials and approves deployment |
| MTP-02 | Separate authenticated editorial CMS, import, review, asset storage and versioned publishing | Server-enforced roles, draft isolation, audit trail and backup restore verified |
| MTP-03 | Licensed Scripture, Rosary, rite-aware calendar, audio and optional offline | Rights confirmed, features validated on supported devices and added according to usage |

Start MTP-01A with a generic approved-only loader and synthetic fixtures isolated from production. The existing devotions can enter public builds after the owner clears the associated text, documents and imagery. Keep Cloudflare integration disabled until the release gate is ready.
