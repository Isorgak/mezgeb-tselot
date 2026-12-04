# Testing and Cloudflare release

## Owner Git handoff

Use the existing public repository and `main` branch. Review `git diff --cached --name-status` and `git diff --cached` before committing. Stage only reviewed source and cleared content. Keep `private/`, source documents, editorial backups, credentials and `out/` outside Git. Git ignore rules assist staging. The build separately limits what is emitted to the deploy directory.

## Verification

From a clean checkout, run `python -m unittest discover -s tests -v` and `python build.py`. There is no package-install step. CI runs both commands and checks the generated script with Node. Preview only the deploy directory with `python -m http.server 8080 --bind 127.0.0.1 --directory out`.

The builder refuses an output directory containing stale files or links. If a withdrawn asset remains from a previous build, move the generated directory aside before rebuilding. Confirm the Pages deployment contains only the new output and review older deployments for withdrawn material as appropriate.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Source | Owner-connected GitHub repository |
| Production branch | `main` |
| Build root | Repository root |
| Framework preset | None |
| Build command | `python3 build.py` |
| Output directory | `out` |
| Build Python | `3.13.3` via `.python-version` |
| Runtime secrets | None |

The owner can import the GitHub repository under Workers & Pages, apply these settings and choose when production and preview builds are enabled. The first production release includes the complete online Novena, its online book and the cleared sacred artwork. The owner approved the restored text with two uncertain cover passages omitted and withheld display of the original cover and distribution of the PDF and DOCX. Keep the originals in private storage. Confirm HTTP status, HTTPS, empty state or approved catalogue, direct hash URLs, and approved downloads at the assigned URL after deployment. [Cloudflare static HTML](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) · [Cloudflare build image](https://developers.cloudflare.com/pages/configuration/build-image/)

For rollback, the owner can select a retained production deployment in Pages and reconcile the restored release with Git before the next build. Preserve the approved release manifest and revision for reproducible rebuilds.
