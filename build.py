"""Build the public library from explicitly cleared release inputs."""
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
ASSET_NAME = re.compile(r"[a-z0-9][a-z0-9-]*\.(jpg|jpeg|png|webp|avif|pdf|docx|mp3|m4a|ogg|wav|mp4|webm)")
RECORD_ID = re.compile(r"[a-z0-9][a-z0-9-]*")
MAX_ASSET_SIZE = 25 * 1024 * 1024
MEDIA_TYPES = {"pdf", "docx", "audio", "video", "image", "file"}
ENTRY_TYPES = MEDIA_TYPES | {"prayer", "novena", "book", "link"}


def approved(record):
    return (
        record.get("editorialStatus") == "approved"
        and record.get("rightsStatus") == "cleared"
        and not record.get("local")
        and record.get("reviewStatus") in (None, "approved")
    )


def index_records(records, kind):
    indexed = {}
    for record in records:
        key = record["id"]
        if not RECORD_ID.fullmatch(key) or key in indexed:
            raise ValueError(f"Invalid or duplicate {kind} ID: {key}")
        indexed[key] = record
    return indexed


def validate_catalogue(data):
    if data.get("schemaVersion") != 2 or data.get("language") != "ti":
        raise ValueError("Unsupported public catalogue schema or primary language.")
    if set(data) != {"schemaVersion", "language", "entries", "categories", "collections", "assets"}:
        raise ValueError("Unexpected public catalogue fields.")
    categories = index_records(data["categories"], "category")
    collections = index_records(data["collections"], "collection")
    entries = index_records(data["entries"], "entry")
    assets = data["assets"]
    used_assets = set()
    for key, record in (entries | collections).items():
        if not approved(record):
            raise ValueError(f"Uncleared record: {key}")
    if entries.keys() & collections.keys():
        raise ValueError("Entry and collection IDs must be distinct.")
    for key, record in entries.items():
        if record["type"] not in ENTRY_TYPES or record["category"] not in categories:
            raise ValueError(f"Unsupported type or category: {key}")
        for field, targets in (
            ("collectionId", collections), ("readerId", entries), ("relatedTo", entries)
        ):
            if record.get(field) and record[field] not in targets:
                raise ValueError(f"Unknown {field} in {key}")
        if record["type"] in MEDIA_TYPES and not record.get("file"):
            raise ValueError(f"Missing resource file: {key}")
        if record["type"] == "link":
            url = urlsplit(record["url"])
            if url.scheme != "https" or not url.hostname or url.username or url.password:
                raise ValueError(f"Public links must use HTTPS without credentials: {key}")
        detail = record.get("detail", {})
        for name in (record.get("file"), detail.get("artwork"), detail.get("cover")):
            if name:
                used_assets.add(name)
    for key, record in collections.items():
        for entry_id in record.get("entryIds", []):
            if entry_id not in entries or entries[entry_id].get("collectionId") != key:
                raise ValueError(f"Invalid collection membership: {key}/{entry_id}")
        if record.get("artwork"):
            used_assets.add(record["artwork"])
    if used_assets != set(assets):
        raise ValueError("Referenced assets must match the approved asset manifest.")
    for name, record in assets.items():
        if not ASSET_NAME.fullmatch(name) or not approved(record):
            raise ValueError(f"Uncleared or invalid asset: {name}")


def script_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def assemble(root):
    approved_dir = root / "content" / "approved"
    manifest = approved_dir / "library.json"
    if manifest.resolve() != manifest:
        raise ValueError("The approved catalogue must be a regular repository file.")
    data = json.loads(manifest.read_text(encoding="utf-8"))
    validate_catalogue(data)
    output = {}
    file_urls = {}
    for name, approval in sorted(data.pop("assets").items()):
        source = approved_dir / "assets" / name
        if source.resolve() != source or not source.is_file():
            raise ValueError(f"Missing or linked public asset: {name}")
        if source.stat().st_size > MAX_ASSET_SIZE:
            raise ValueError(f"Asset exceeds Cloudflare Pages size limit: {name}")
        payload = source.read_bytes()
        if hashlib.sha256(payload).hexdigest() != approval.get("sha256"):
            raise ValueError(f"Asset differs from the reviewed version: {name}")
        output[f"assets/{name}"] = payload
        file_urls[name] = f"./assets/{name}"

    site = root / "site"
    template = (site / "template.html").read_text(encoding="utf-8")
    replacements = {
        "CATALOGUE_CSS": (site / "catalogue.css").read_text(encoding="utf-8"),
        "CATALOGUE_JS": (site / "catalogue.js").read_text(encoding="utf-8"),
        "NOVENA_JS": (site / "novena.js").read_text(encoding="utf-8"),
        "DESIGN_CSS": (site / "design.css").read_text(encoding="utf-8"),
        "DESIGN_JS": (site / "design.js").read_text(encoding="utf-8"),
        "CONTENT": script_json(data),
        "FILES": script_json(file_urls),
    }
    html = re.sub(r"__([A-Z_]+)__", lambda match: replacements[match[1]], template)
    output["index.html"] = html.encode("utf-8")
    return output


def build(root=ROOT):
    output = assemble(root)
    destination = root / "out"
    if destination.resolve() != destination:
        raise ValueError("out must be a local directory.")
    for path in destination.rglob("*"):
        if path.resolve() != path or (
            path.is_file() and path.relative_to(destination).as_posix() not in output
        ):
            raise ValueError("out contains stale files or links. Move it aside and rebuild.")
    for name, payload in output.items():
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(payload)
    print(f"Built {len(output)} file(s) in out/ ({sum(map(len, output.values()))} bytes).")


if __name__ == "__main__":
    try:
        build()
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise SystemExit(f"Build failed: {error}") from error
