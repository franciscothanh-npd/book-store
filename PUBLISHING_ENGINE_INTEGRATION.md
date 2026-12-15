# Publishing Engine and Book Store integration

## Architecture

AI BOOK CREATOR ULTIMATE is the authoring, research, review and editorial workflow. The Publishing Engine is a local Windows utility that converts a locked DOCX manuscript into DOCX (source copy), PDF and EPUB. The Book Store is a static public catalogue that serves only approved public assets.

These components are connected by a controlled file handoff, not by a live server API:
1. ChatGPT supports the manuscript workflow and prepares the final DOCX.
2. The Project Owner stores the versioned manuscript in the private project workspace.
3. The Publishing Engine runs locally on Windows and creates output files plus `BUILD_REPORT.json`.
4. The author/editor performs visual and content QA on each output format; specialist reviews are completed where the subject requires them.
5. Rights and licensing checks are recorded separately. The Project Owner approves the exact version, formats and public release scope.
6. Only after approval are the approved public files and metadata added to this repository.

## Current local Engine baseline – 15 December 2026

- Package version tested on the Project Owner's Windows computer: **Publishing Engine v1.0.4**.
- Owner-run automated regression suite: **13/13 tests PASS**.
- A QA fixture build successfully produced DOCX, PDF, EPUB and `BUILD_REPORT.json`; the output package was reviewed within that fixture's scope.
- This evidence applies to the tested v1.0.4 package and fixture only. It does not guarantee identical results for every manuscript, Word feature, PDF reader or EPUB reader.
- Older references to v1.0.2 and 9 tests in earlier notes are superseded by this baseline.
- One Windows batch invocation displayed a UTF-8 BOM character before `@echo off`; the commands continued and the fixture build completed. Treat the launcher encoding as a minor packaging issue to remove in a subsequent Engine maintenance release.

## Engine output

A normal build produces:
- `<Book_Title>.docx`: copy of the source manuscript.
- `<Book_Title>.pdf`: reflowed PDF generated from supported DOCX content.
- `<Book_Title>.epub`: basic reflowable EPUB 3.
- `BUILD_REPORT.json`: source and output SHA-256 fingerprints, build time, engine version and the explicit state `NOT_REVIEWED`.

The build report is a technical provenance record. It does not certify factual accuracy, Catholic doctrinal conformity, copyright ownership, editorial quality, accessibility, ISBN status, legal compliance or permission to publish. It deliberately records `ownerApproved: false` and `rightsChecked: false`.

## Release handoff

1. Keep source DOCX, generated outputs, build report and QA records in the private book project folders.
2. Open DOCX, PDF and EPUB in independent applications. Check typography, Vietnamese glyphs, pagination, headings, tables, images, links, navigation and metadata.
3. Record each test in the project's Production Test Log. Assign Issue IDs, fix by Change ID and retest.
4. Complete the Rights Register and all domain-specific reviews.
5. Obtain the Project Owner's explicit approval for the exact version, formats, rights scope and public release.
6. Copy only the approved public files into `books/BOOK-XXX/`; do not copy internal QA reports, BUILD_REPORT.json, private manuscripts, Rights Register or personal data.
7. Complete `templates/book.json` with the actual approved metadata, update `books.json`, and record approval date and a substantive public rights note.
8. Run `python scripts/validate_catalog.py`, review the pull request and wait for CI to pass.
9. Merge and enable GitHub Pages only after separate explicit Owner authorization for the website's public release.

## Why the handoff is manual

The Book Store is a static GitHub Pages site. It cannot run the local Python Publishing Engine, authenticate a private administrator, process manuscripts on a server or protect unpublished downloads. Adding a server or cloud processing service would change the architecture, introduce operational/security obligations and potentially incur costs. The current design intentionally avoids those dependencies.

## Technical boundaries

- PDF/EPUB are conversions of supported DOCX structures, not guaranteed layout-identical reproductions.
- Advanced Word elements such as headers/footers, footnotes/endnotes, floating images, text boxes, SmartArt, equations, cross-references and complex section layouts require separate review and may not be preserved.
- Build success and automated structural checks are not equivalent to human visual QA.
- The public repository is public even while GitHub Pages is disabled. Never commit unapproved material.

## Tests

From the Book Store repository root, run:
```bash
python scripts/validate_catalog.py
python scripts/test_validate_catalog.py
node scripts/test_frontend.js
```

To test the Publishing Engine, extract its package, open a terminal in the extracted engine folder, install its dependencies, then run:
```bash
python tests/test_publishing_engine.py
```
The v1.0.4 regression suite contains 13 tests covering output generation, DOCX/PDF/EPUB integrity, EPUB navigation and references, hash reporting, publication-state defaults and overwrite protection.
