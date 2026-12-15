# Book Store publishing workflow

## Purpose and boundary
This repository is a static public-facing catalogue. It is not the manuscript workspace and it has no private access control, payment processing, user accounts or protected downloads. Anything committed to a public repository may be accessible to the public.

The website must list only books that have:
1. Completed manuscript editing and factual/domain review appropriate to the book.
2. Passed production QA for each supplied format.
3. Completed copyright, licensing and image/font rights checks.
4. Received explicit Project Owner approval for public release.

No draft, internal manuscript, private review report or unapproved cover may be added to the public catalogue.

## Package layout for each approved book

```text
books/
  BOOK-001/
    cover.png
    book.pdf
    book.docx
    book.epub
    book.json
    description.md
    quality-report.docx
```

Only files intended for public access should be placed in this public repository. Keep internal review material and private working files in the private project workspace. The public repository does not make a file private just because the website does not link to it.

## Catalogue record
- The website reads `books.json` at the repository root.
- The local Publishing Engine produces DOCX/PDF/EPUB and a technical `BUILD_REPORT.json`; see `PUBLISHING_ENGINE_INTEGRATION.md` for the controlled handoff.
- `books.json` is a JSON array.
- `book.schema.json` defines the metadata shape.
- `templates/book.json` is a non-publication draft template; do not copy it unchanged into the catalogue.
- Each public record must have `visibility: "PUBLIC"`, `approved: true`, `ownerApproved: true`, and `rightsChecked: true`.
- Use relative paths for files stored in this repository, or HTTPS URLs for externally hosted assets.
- Do not use private Drive links or links that require the owner's login; website visitors cannot access them.

## Release procedure
1. Complete the manuscript and production outputs in the relevant private project folder.
2. Complete the quality report and rights register.
3. Obtain the Project Owner's explicit approval for the exact version and public release.
4. Copy only approved public assets into `books/BOOK-XXX/`.
5. Add the matching metadata record to `books.json`.
6. Run `python scripts/validate_catalog.py` from the repository root.
7. Review the proposed changes on a review branch.
8. Merge to `main` only after the Project Owner explicitly approves the exact release.
9. Configure/enable GitHub Pages only after the Project Owner authorizes deployment; then verify the public site and each download link.

## Current state
- Catalogue is intentionally empty.
- No book has been approved for public listing in this repository.
- This implementation branch is for review.
- This work does not enable GitHub Pages or authorize public deployment.
