#!/usr/bin/env python3
"""Validate the public Book Store catalogue before a release. Python standard library only."""
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / "books.json"
ID_PATTERN = re.compile(r"^BOOK-[0-9]{3,}$")
REQUIRED = (
    "id", "title", "author", "category", "description", "language",
    "updatedAt", "visibility", "approved", "ownerApproved", "rightsChecked", "formats",
    "approvalDate", "rightsNote"
)
FORMAT_KEYS = {"pdf", "docx", "epub"}

def fail(message):
    print("ERROR:", message)
    return False

def check_resource(value, label, errors):
    if not isinstance(value, str) or not value.strip():
        errors.append(f"{label}: missing URL/path")
        return
    raw = value.strip()
    parsed = urlparse(raw)
    if parsed.scheme:
        if parsed.scheme != "https" or not parsed.netloc or parsed.username or parsed.password:
            errors.append(f"{label}: only HTTPS external URLs are permitted")
        return
    decoded_path = unquote(parsed.path)
    if raw.startswith("/") or "\\" in raw or "\\" in decoded_path:
        errors.append(f"{label}: paths must be repository-relative and cannot contain backslashes")
        return
    if any(segment in {".", ".."} for segment in decoded_path.split("/")):
        errors.append(f"{label}: dot-segment paths are not permitted")
        return
    path_part = decoded_path
    target = (ROOT / path_part).resolve()
    try:
        target.relative_to(ROOT.resolve())
    except ValueError:
        errors.append(f"{label}: path escapes repository root")
        return
    if not target.is_file():
        errors.append(f"{label}: local file does not exist: {path_part}")

def main():
    if not CATALOGUE.is_file():
        return 2 if fail("books.json not found") else 2
    try:
        data = json.loads(CATALOGUE.read_text(encoding="utf-8"))
    except Exception as exc:
        return 2 if fail(f"books.json is invalid JSON: {exc}") else 2
    if not isinstance(data, list):
        return 2 if fail("top-level books.json value must be an array") else 2

    errors = []
    seen = set()
    for index, book in enumerate(data):
        label = f"books.json[{index}]"
        if not isinstance(book, dict):
            errors.append(f"{label}: each catalogue item must be an object")
            continue
        missing = [key for key in REQUIRED if key not in book]
        if missing:
            errors.append(f"{label}: missing fields: {', '.join(missing)}")
            continue
        for key in ("title", "author", "category", "description", "language"):
            if not isinstance(book[key], str) or not book[key].strip():
                errors.append(f"{label}.{key}: must be a non-empty string")
        book_id = book["id"]
        if not isinstance(book_id, str) or not ID_PATTERN.fullmatch(book_id):
            errors.append(f"{label}.id: expected BOOK-001 style identifier")
        elif book_id in seen:
            errors.append(f"{label}.id: duplicate identifier {book_id}")
        else:
            seen.add(book_id)

        if book.get("visibility") != "PUBLIC":
            errors.append(f"{label}: only PUBLIC records may appear in books.json")
        for flag in ("approved", "ownerApproved", "rightsChecked"):
            if book.get(flag) is not True:
                errors.append(f"{label}.{flag}: must be true before public listing")

        for date_field in ("updatedAt", "approvalDate"):
            try:
                if not isinstance(book[date_field], str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", book[date_field]):
                    raise ValueError("not ISO calendar date")
                date.fromisoformat(book[date_field])
            except Exception:
                errors.append(f"{label}.{date_field}: expected YYYY-MM-DD")

        if not isinstance(book["rightsNote"], str) or len(book["rightsNote"].strip()) < 5:
            errors.append(f"{label}.rightsNote: record the rights review outcome")

        formats = book.get("formats")
        if not isinstance(formats, dict) or not formats:
            errors.append(f"{label}.formats: provide at least one public format")
        else:
            unknown = set(formats) - FORMAT_KEYS
            if unknown:
                errors.append(f"{label}.formats: unsupported keys {sorted(unknown)}")
            for fmt, value in formats.items():
                check_resource(value, f"{label}.formats.{fmt}", errors)

        for field in ("cover", "readerUrl"):
            # Optional URL fields must be omitted when unavailable, not empty/null.
            if field in book:
                check_resource(book[field], f"{label}.{field}", errors)

    if errors:
        print("CATALOGUE VALIDATION: FAIL")
        for error in errors:
            print("-", error)
        return 1

    print(f"CATALOGUE VALIDATION: PASS ({len(data)} public books)")
    print("Every listed book has public visibility, owner approval and rights review.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
