# Mezgeb Tselot Pro | መዝገብ ጸሎት

A free, Tigrinya-first Catholic prayer and spiritual library with particular attention to Eritrean Catholic and Ge’ez heritage.

## Build and test

Use Python 3.13 (the Pages version is pinned in `.python-version`). The app and tests use the Python standard library. No package installation is required. Tests also check generated JavaScript syntax when Node is on PATH. CI uses the version in `.node-version` for that check.

```powershell
python -m unittest discover -s tests -v
python build.py
python -m http.server 8080 --bind 127.0.0.1 --directory out
```

Open `http://127.0.0.1:8080/`. The first approved release contains the complete Mary, Untier of Knots Novena, the online prayer book, and the approved sacred artwork. The public catalogue, search, collections, resource and Novena readers are built from HTML, CSS and JavaScript in `site/`.

| Path | Purpose |
| --- | --- |
| `site/` | Public read-only application source |
| `build.py` | Validates and assembles the approved-only public site |
| `content/approved/` | Public catalogue and explicitly manifest-listed assets |
| `tests/`, `.github/workflows/` | Offline regression tests and GitHub CI |
| `out/` | Generated static website for Cloudflare Pages |
| `private/review/` | Local V2 application and complete restored Novena, excluded from Git |
| `private/mt-novena-01/` | Local recovery archive, originals and validation evidence |

## Private Novena review

In the existing owner workspace, run `python -m http.server 8080 --bind 127.0.0.1 --directory private/review` with the public preview server stopped. The supplied local build is already in that directory. Use `python private/review/build.py` when regenerating it from its private inputs. Keep this directory in owner-controlled storage. A public clone contains the public application and release manifest.

## Documentation

- [Architecture and release inputs](docs/architecture.md)
- [Cloudflare Pages and verification](docs/release.md)
- [Novena restoration and source map](docs/novena-restoration.md)
- [Editorial and migration status](docs/content-review.md)
- [Development roadmap](docs/roadmap.md)
- [Initial repository inspection](docs/inspection.md)
- [Development instructions](AGENTS.md)
