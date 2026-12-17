import tempfile
import unittest
from pathlib import Path
from inspect_release_candidate import inspect

class CandidateTests(unittest.TestCase):
    def test_inventory(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            (p / "book.pdf").write_bytes(b"synthetic fixture")
            r = inspect(p)
            self.assertFalse(r["ownerApproved"])
            self.assertFalse(r["rightsChecked"])
            self.assertEqual(r["status"], "DRAFT")
            self.assertEqual(len(r["files"][0]["sha256"]), 64)

    def test_reject_internal_file(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)
            (p / "book.pdf").write_bytes(b"fixture")
            (p / "BUILD_REPORT.json").write_text("{}")
            with self.assertRaises(ValueError):
                inspect(p)

    def test_reject_empty(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "book.pdf").touch()
            with self.assertRaises(ValueError):
                inspect(d)

    def test_require_book(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "cover.png").write_bytes(b"fixture")
            with self.assertRaises(ValueError):
                inspect(d)

if __name__ == "__main__":
    unittest.main()
