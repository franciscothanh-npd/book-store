# Book Store publishing workflow

## Purpose and boundary
This repository is a static public-facing catalogue. It is not the manuscript workspace and it has no private access control, payment processing, user accounts or protected downloads. Anything committed to a public repository may be accessible to the public.

The website must list only books that have:
1. Completed manuscript editing and factual/domain review appropriate to the book.
2. Passed production QA for each supplied format.
3. Completed copyright, licensing and image/font rights checks.
4. Received explicit Project Owner approval for the exact public release.

No draft, internal manuscript, private review report or unapproved cover may be added to the public catalogue.

## Public package layout for each approved book

```text
books/
  BOOK-001/
    cover.png
    book.pdf
    book.docx       # only when DOCX download is explicitly approved
    book.epub
    book.json
    description.md
```

Only assets intended for public access belong in this repository. The following remain private in Google Drive and must not be committed here:
- source manuscript versions and working drafts;
- `BUILD_REPORT.json` and SHA-256 build evidence;
- internal QA reports, screenshots, defect logs and test records;
- Rights Register, contracts, permission emails and legal notes;
- private research notes, source files and personal data.

A public-facing description or release note may be included only after it is approved for publication. An internal quality report is not a public book asset.

## Catalogue record
- The website reads `books.json` at the repository root.
- The local Publishing Engine produces DOCX/PDF/EPUB and a technical `BUILD_REPORT.json`; see `PUBLISHING_ENGINE_INTEGRATION.md` for the controlled handoff.
- `books.json` is a JSON array.
- `book.schema.json` defines the metadata shape for public book records.
- `templates/book.json` is a non-publication draft template; do not copy it unchanged into the catalogue.
- Each public record must have `visibility: "PUBLIC"`, `approved: true`, `ownerApproved: true`, and `rightsChecked: true`.
- Use relative paths for files stored in this repository, or HTTPS URLs for externally hosted assets.
- Do not use private Drive links or links that require the owner's login; website visitors cannot access them.
- The front-end publication gate is a safety check, not access control. It does not make unapproved files private.

## Release procedure
1. Complete the manuscript and production outputs in the relevant private project folder.
2. Complete the internal quality report, Production Test Log and Rights Register in Google Drive.
3. Obtain the Project Owner's explicit approval for the exact version, formats, rights scope and public release.
4. Copy only the approved public assets into `books/BOOK-XXX/`.
5. Add the matching metadata record to `books.json`.
6. Run `python scripts/validate_catalog.py` from the repository root.
7. Review the proposed changes on a review branch and wait for CI to pass.
8. Merge to `main` only after the Project Owner explicitly approves the exact website release.
9. Configure/enable GitHub Pages only after separate explicit Owner authorization for public deployment; then verify the public site and every download link.

## Current verified state – 17 December 2026
- The authoritative website implementation is already merged into the repository's `main` branch (baseline commit `6589cef05b7c5e4c237fa8ab8ed0f331957b30bd`). The main branch is the source of record; review branches are for proposed changes, not the live website.
- The public catalogue `books.json` is intentionally empty (`[]`). No real book is approved for public listing.
- The repository is public. Never commit private manuscripts, internal QA, rights records, credentials or unapproved assets.
- The latest project checkpoint records a successful CI/browser QA run and 14/14 catalogue-validator regression tests. This is implementation QA, not proof of a live public deployment.
- GitHub Pages has not been independently verified as enabled or live in the latest project checkpoint. The expected URL is `https://franciscothanh-npd.github.io/book-store/`; do not call it live until it has been opened and checked.
- Publishing Engine v1.0.6 is the current private Drive baseline. Its isolated Linux test suite passed 17/17; Windows installation and independent reader QA remain open.
- No public deployment or real-book release is authorized by this document. Obtain separate explicit Project Owner authorization before either action.
