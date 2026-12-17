"""Read-only inventory of a private release candidate. Never publishes."""
import argparse
import hashlib
import json
from pathlib import Path

ALLOWED = {"book.pdf", "book.docx", "book.epub", "cover.png"}

def inspect(root):
    root = Path(root)
    if root.is_symlink() or not root.is_dir():
        raise ValueError("Expected a real candidate directory")
    files = []
    for p in sorted(root.iterdir()):
        if p.name not in ALLOWED or p.is_symlink() or not p.is_file():
            raise ValueError("Unexpected candidate entry: " + p.name)
        if not p.stat().st_size:
            raise ValueError("Empty file: " + p.name)
        h = hashlib.sha256()
        with p.open("rb") as f:
            for chunk in iter(lambda: f.read(1024 * 1024), b""):
                h.update(chunk)
        files.append({"name": p.name, "bytes": p.stat().st_size, "sha256": h.hexdigest()})
    if not any(f["name"] in {"book.pdf", "book.docx", "book.epub"} for f in files):
        raise ValueError("At least one book format required")
    return {"status": "DRAFT", "ownerApproved": False, "rightsChecked": False,
            "files": files, "note": "Inventory only; not format QA or publication approval."}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("candidate", help="Private folder containing only candidate public assets")
    args = parser.parse_args()
    try:
        print(json.dumps(inspect(args.candidate), indent=2))
    except (OSError, ValueError) as exc:
        parser.exit(1, str(exc) + "\n")
