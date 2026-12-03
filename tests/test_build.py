import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unittest

from build import ROOT, assemble, build


class PublicBuildTests(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.root = Path(workspace.name).resolve()
        shutil.copytree(ROOT / "site", self.root / "site")
        self.approved = self.root / "content" / "approved"
        self.approved.mkdir(parents=True)
        self.manifest = self.approved / "library.json"
        self.data = json.loads((ROOT / "content/approved/library.json").read_text(encoding="utf-8"))
        self.data.update(entries=[], collections=[], assets={})
        self.cleared = {"editorialStatus": "approved", "rightsStatus": "cleared"}

    def output(self):
        self.manifest.write_text(json.dumps(self.data), encoding="utf-8")
        return assemble(self.root)

    def prayer(self, **fields):
        return {"id": "test-prayer", "title": "Synthetic test entry", "type": "prayer",
                "category": "marian", "paragraphs": ["Test data only."], **self.cleared, **fields}

    def test_empty_export_is_deterministic_and_ignores_private_files(self):
        private = self.root / "private" / "review"
        private.mkdir(parents=True)
        (private / "content.json").write_text("PRIVATE_CONTENT_SENTINEL", encoding="utf-8")
        output = self.output()
        self.assertEqual(list(output), ["index.html"])
        self.assertEqual(output, self.output())
        html = output["index.html"].decode()
        self.assertNotIn("PRIVATE_CONTENT_SENTINEL", html)
        self.assertNotIn("Local content manager", html)
        self.assertNotIn("indexedDB", html)
        self.assertNotIn("mary-undoer-of-knots", html)
        self.assertIn('"entries":[]', html)
        if node := shutil.which("node"):
            scripts = re.findall(r"<script>(.*?)</script>", html, re.S)
            self.assertEqual(len(scripts), 1)
            subprocess.run([node, "--check", "-"], input=scripts[0].encode("utf-8"), check=True)

    def test_approved_prayer_can_be_built(self):
        self.data["entries"] = [self.prayer(paragraphs=["</script> Test only"])]
        html = self.output()["index.html"].decode()
        self.assertIn("Synthetic test entry", html)
        self.assertIn(r"\u003c/script> Test only", html)

    def test_unapproved_and_legacy_drafts_fail(self):
        for fields in ({"rightsStatus": "pending"}, {"editorialStatus": "draft"},
                       {"reviewStatus": "needs-review"}, {"local": True}):
            with self.subTest(fields=fields):
                self.data["entries"] = [self.prayer(**fields)]
                with self.assertRaisesRegex(ValueError, "Uncleared record"):
                    self.output()

    def test_duplicate_and_missing_references_fail(self):
        self.data["entries"] = [self.prayer(), self.prayer()]
        with self.assertRaisesRegex(ValueError, "duplicate"):
            self.output()
        self.data["entries"] = [self.prayer(collectionId="missing")]
        with self.assertRaisesRegex(ValueError, "Unknown collectionId"):
            self.output()

    def test_unsafe_external_link_fails(self):
        self.data["entries"] = [self.prayer(type="link", url="javascript:alert(1)")]
        with self.assertRaisesRegex(ValueError, "HTTPS"):
            self.output()

    def test_only_hash_matched_approved_assets_are_emitted(self):
        assets = self.approved / "assets"
        assets.mkdir()
        (assets / "test.pdf").write_bytes(b"%PDF-test")
        (assets / "private.pdf").write_bytes(b"EXCLUDED")
        self.data["entries"] = [self.prayer(type="pdf", file="test.pdf")]
        self.data["assets"] = {"test.pdf": {**self.cleared,
            "sha256": hashlib.sha256(b"%PDF-test").hexdigest()}}
        output = self.output()
        self.assertEqual(set(output), {"index.html", "assets/test.pdf"})
        self.assertEqual(output["assets/test.pdf"], b"%PDF-test")
        (assets / "test.pdf").write_bytes(b"%PDF-replaced")
        with self.assertRaisesRegex(ValueError, "reviewed version"):
            self.output()

    def test_rejects_unmanifested_and_unsafe_asset_paths(self):
        self.data["entries"] = [self.prayer(type="pdf", file="test.pdf")]
        with self.assertRaisesRegex(ValueError, "approved asset manifest"):
            self.output()
        name = "../../private/secret.pdf"
        self.data["entries"][0]["file"] = name
        self.data["assets"][name] = self.cleared
        with self.assertRaisesRegex(ValueError, "invalid asset"):
            self.output()

    def test_stale_output_cannot_be_reused(self):
        self.output()
        out = self.root / "out"
        out.mkdir()
        retired = out / "withdrawn.pdf"
        retired.write_bytes(b"withdrawn")
        with self.assertRaisesRegex(ValueError, "stale files"):
            build(self.root)
        self.assertEqual(retired.read_bytes(), b"withdrawn")
        self.assertFalse((out / "index.html").exists())


if __name__ == "__main__":
    unittest.main()
