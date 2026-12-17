# Publishing Engine and Book Store integration

## Architecture

AI BOOK CREATOR ULTIMATE is the authoring, research, review and editorial workflow. The Publishing Engine is a Windows utility that converts a locked DOCX manuscript into DOCX, PDF and EPUB. The Book Store is a static public catalogue that serves only approved public assets.

These components are connected by a controlled file handoff, not by a live server API:
1. ChatGPT supports the manuscript workflow and prepares the final DOCX.
2. The Project Owner stores the versioned manuscript in the private project workspace.
3. The Publishing Engine runs in its supported local environment and creates output files plus `BUILD_REPORT.json`.
4. The author/editor performs visual and content QA on each output format; specialist reviews are completed where the subject requires them.
5. Rights and licensing checks are recorded separately. The Project Owner approves the exact version, formats and public release scope.
6. Only after approval are the approved public files and metadata added to this repository.

## Current Engine baseline – 17 December 2026

- Current private Google Drive source version: **Publishing Engine v1.0.6**.
- Engine SHA-256: `3107d133bed6e3005afcc8f3169a460487c33ef938991dc72f7f95dcb15b92d4`.
- Test suite SHA-256: `7a9a9222e227eed218974d5e08a846963cf7f322145ae823ce5ddea8bd78f943`.
- Isolated Linux regression suite: **17/17 tests PASS**.
- A separate build from the actual QA fixture generated DOCX, PDF and EPUB. PDF and DOCX outputs were visually inspected in the validation runtime; EPUB ZIP/XML/OPF/navigation structure passed.
- This is not evidence of Windows installation or execution on the Project Owner's computer.
- Microsoft Word QA and independent EPUB-reader/device QA remain open. Full clean-Windows reproduction and end-to-end Book Store handoff also remain open.
- Earlier v1.0.4 / 13-test statements in historical notes are superseded by this section for the current Drive baseline. Do not infer that the public GitHub repository contains the Engine source; the Engine remains in the private production workspace.

## Engine output

A normal build produces:
- `<Book_Title>.docx`: copy of the source manuscript.
- `<Book_Title>.pdf`: PDF generated from supported DOCX content.
- `<Book_Title>.epub`: reflowable EPUB 3.
- `BUILD_REPORT.json`: source and output SHA-256 fingerprints, build time, engine version and explicit review/approval defaults.

The build report is a technical provenance record. It does not certify factual accuracy, Catholic doctrinal conformity, copyright ownership, editorial quality, accessibility, ISBN status, legal compliance or permission to publish. It deliberately records `ownerApproved: false` and `rightsChecked: false`.

## Controlled release handoff

1. Keep source DOCX, generated outputs, build report and QA records in the private book project folders on the synchronized Drive workspace.
2. Open DOCX, PDF and EPUB in independent applications. Check typography, Vietnamese glyphs, pagination, headings, tables, images, links, navigation and metadata.
3. Record each test in the project's Production Test Log. Assign Issue IDs, fix by Change ID and retest.
4. Complete the Rights Register and all domain-specific reviews.
5. Obtain the Project Owner's explicit approval for the exact version, formats, rights scope and public release.
6. Copy only approved public files into `books/BOOK-XXX/`; do not copy internal QA reports, `BUILD_REPORT.json`, private manuscripts, Rights Register or personal data.
7. Complete `templates/book.json` with actual approved metadata, update `books.json`, and record approval date and a substantive public rights note. Omit optional `cover` and `readerUrl` fields when unavailable; if present, use a non-empty valid resource path or HTTPS URL. The draft template omits `readerUrl` by default; remove the example cover path if no approved cover is supplied.
8. Run `python scripts/validate_catalog.py`, review the proposed changes on a branch and wait for CI to pass.
9. Merge to `main` and enable GitHub Pages only after separate explicit Owner authorization for the exact website release and public deployment.
10. Verify the live website, book detail, reader behavior and every public download link after deployment.

## Why the handoff is manual

The Book Store is a static website. It cannot run the local Python Publishing Engine, authenticate a private administrator, process manuscripts on a server or protect unpublished downloads. Adding a server or cloud processing service would change the architecture, introduce operational/security obligations and potentially incur costs. The current design intentionally avoids those dependencies.

## Technical boundaries

- PDF/EPUB are conversions of supported DOCX structures, not guaranteed layout-identical reproductions.
- Advanced Word elements such as headers/footers, footnotes/endnotes, floating images, text boxes, SmartArt, equations, cross-references and complex section layouts require separate review and may not be preserved.
- Build success and automated structural checks are not equivalent to human visual QA.
- The public repository is public even while Pages is disabled. Never commit unapproved material.
- A static site has no private downloads, DRM, user accounts, payment system or server-side administration.

## Tests

From the Book Store repository root, run:

```bash
python scripts/validate_catalog.py
python scripts/test_validate_catalog.py
node scripts/test_frontend.js
```

The Engine's current v1.0.6 regression suite contains 17 tests. Use the versioned Engine package's Windows instructions and record the actual Windows result separately; do not treat the isolated Linux result as a Windows test.
