# Repository and environment inspection

Inspected December 3, 2026, in the existing `mezgeb-tselot` worktree. Git reports `main` as an unborn branch configured to track `origin/main`. No local branches, tracking refs, tags or commits resolve. At intake all 11 V2 files were untracked. The parent directory holds the source ZIP.

Both fetch and push URLs for `origin` resolve to `https://github.com/Isorgak/mezgeb-tselot.git`. The request contained a placeholder URL, so the configured origin was used as the candidate official repository. The initial sandboxed query failed DNS. An authorized read-only retry of `git ls-remote --symref origin` succeeded and returned no advertised refs or default branch. Repository visibility and ownership were not established by this query. No remote or branch settings were edited.

| Tool | Observed |
| --- | --- |
| Git | 2.45.1.windows.1 |
| Node | 24.19.0 |
| npm | 11.17.0 via npm.cmd |
| Python | 3.14.6 |
| GitHub CLI | Unavailable on PATH |

V2 consists of a Python build script, an HTML template and generated standalone page, CSS, JavaScript, the JSON catalogue, two images and two source documents. The prototype implements hash-based readers, catalogue filters, local bookmarks/progress, and a browser-local editing interface backed by IndexedDB. The standalone page embeds source documents. This makes even the generated HTML a private review artifact. There is no package manifest, automated test suite, CI workflow or production deployment configuration at intake.

The ZIP passed its CRC check and all 11 files matched the extracted baseline byte for byte. An isolated Windows rebuild completed but generated escaped backslashes in resource keys where the shipped HTML uses forward slashes. The supplied artifact remains the review entry point. Browser persistence, resource opening and mobile interaction were outside the MTP-00 verification run.
