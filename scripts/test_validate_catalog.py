#!/usr/bin/env python3
"""Standard-library regression tests for the public catalogue validator."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SOURCE_ROOT = Path(__file__).resolve().parents[1]
VALIDATOR_SOURCE = SOURCE_ROOT / "scripts" / "validate_catalog.py"

def approved_book():
    return {
        "id": "BOOK-001",
        "title": "A Sample Approved Book",
        "subtitle": "A test record",
        "author": "Test Author",
        "category": "Education",
        "description": "A public catalogue test fixture.",
        "language": "vi",
        "year": 2026,
        "updatedAt": "2026-12-15",
        "tags": ["test"],
        "cover": "books/BOOK-001/cover.png",
        "formats": {"pdf": "books/BOOK-001/book.pdf"},
        "visibility": "PUBLIC",
        "approved": True,
        "ownerApproved": True,
        "rightsChecked": True,
        "approvalDate": "2026-12-15",
        "rightsNote": "Author-owned content; rights verified for public release."
    }

class CatalogueValidatorTests(unittest.TestCase):
    def run_catalogue(self, records, assets=None):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            scripts = root / "scripts"
            scripts.mkdir()
            validator = scripts / "validate_catalog.py"
            shutil.copyfile(VALIDATOR_SOURCE, validator)
            (root / "books.json").write_text(
                json.dumps(records, ensure_ascii=False), encoding="utf-8"
            )
            for relative_path, content in (assets or {}).items():
                target = root / relative_path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(content)
            return subprocess.run(
                [sys.executable, str(validator)],
                cwd=root, capture_output=True, text=True, check=False
            )

    def test_empty_catalogue_is_valid(self):
        result = self.run_catalogue([])
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("PASS (0 public books)", result.stdout)

    def test_fully_approved_public_book_is_valid(self):
        assets = {
            "books/BOOK-001/book.pdf": b"test pdf",
            "books/BOOK-001/cover.png": b"test image"
        }
        result = self.run_catalogue([approved_book()], assets)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("PASS (1 public books)", result.stdout)

    def test_optional_resource_fields_may_be_omitted(self):
        book = approved_book()
        del book["cover"]
        result = self.run_catalogue([book], {"books/BOOK-001/book.pdf": b"x"})
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_present_optional_resources_must_not_be_blank_or_non_string(self):
        assets = {"books/BOOK-001/book.pdf": b"x", "books/BOOK-001/cover.png": b"x"}
        for field in ("cover", "readerUrl"):
            for value in ("", "   ", None, False, 0, []):
                with self.subTest(field=field, value=value):
                    book = approved_book()
                    book[field] = value
                    result = self.run_catalogue([book], assets)
                    self.assertNotEqual(result.returncode, 0)
                    self.assertIn(f".{field}: missing URL/path", result.stdout)

    def test_valid_optional_reader_url_is_accepted(self):
        book = approved_book()
        book["readerUrl"] = "books/BOOK-001/book.pdf"
        result = self.run_catalogue([book], {
            "books/BOOK-001/book.pdf": b"x", "books/BOOK-001/cover.png": b"x"
        })
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_draft_template_preserves_schema_optional_resource_contract(self):
        template = json.loads((SOURCE_ROOT / "templates" / "book.json").read_text(encoding="utf-8"))
        schema = json.loads((SOURCE_ROOT / "book.schema.json").read_text(encoding="utf-8"))
        for field in ("cover", "readerUrl"):
            with self.subTest(field=field):
                self.assertNotIn(field, schema["required"])
                self.assertEqual(schema["properties"][field]["minLength"], 1)
                if field in template:
                    self.assertIsInstance(template[field], str)
                    self.assertTrue(template[field].strip())
        self.assertEqual(template["visibility"], "DRAFT")
        for flag in ("approved", "ownerApproved", "rightsChecked"):
            self.assertIs(template[flag], False)

    def test_draft_book_is_rejected(self):
        book = approved_book()
        book["visibility"] = "DRAFT"
        result = self.run_catalogue([book], {"books/BOOK-001/book.pdf": b"x"})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("only PUBLIC records", result.stdout)

    def test_missing_owner_approval_is_rejected(self):
        book = approved_book()
        book["ownerApproved"] = False
        result = self.run_catalogue([book], {"books/BOOK-001/book.pdf": b"x"})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("ownerApproved", result.stdout)

    def test_missing_rights_evidence_is_rejected(self):
        book = approved_book()
        book["rightsNote"] = ""
        result = self.run_catalogue([book], {"books/BOOK-001/book.pdf": b"x"})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("rightsNote", result.stdout)

    def test_duplicate_book_ids_are_rejected(self):
        book = approved_book()
        duplicate = dict(book)
        result = self.run_catalogue(
            [book, duplicate], {"books/BOOK-001/book.pdf": b"x", "books/BOOK-001/cover.png": b"x"}
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("duplicate identifier", result.stdout)

    def test_repository_path_traversal_is_rejected(self):
        book = approved_book()
        book["formats"] = {"pdf": "../outside.pdf"}
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("dot-segment paths are not permitted", result.stdout)

    def test_missing_local_asset_is_rejected(self):
        result = self.run_catalogue([approved_book()])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("local file does not exist", result.stdout)

    def test_non_https_external_asset_is_rejected(self):
        book = approved_book()
        book["formats"] = {"pdf": "http://example.com/book.pdf"}
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("only HTTPS external URLs", result.stdout)

    def test_root_relative_path_is_rejected(self):
        book = approved_book()
        book["formats"] = {"pdf": "/books/BOOK-001/book.pdf"}
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("repository-relative", result.stdout)

    def test_encoded_path_traversal_is_rejected(self):
        book = approved_book()
        book["formats"] = {"pdf": "%2e%2e/outside.pdf"}
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("dot-segment paths", result.stdout)

    def test_approval_date_is_required(self):
        book = approved_book()
        del book["approvalDate"]
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("missing fields", result.stdout)
        self.assertIn("approvalDate", result.stdout)

    def test_compact_date_format_is_rejected(self):
        book = approved_book()
        book["approvalDate"] = "20261215"
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("expected YYYY-MM-DD", result.stdout)

    def test_invalid_calendar_date_is_rejected(self):
        book = approved_book()
        book["updatedAt"] = "2026-02-30"
        result = self.run_catalogue([book])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("expected YYYY-MM-DD", result.stdout)

if __name__ == "__main__":
    unittest.main(verbosity=2)
