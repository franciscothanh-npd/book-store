# Controlled Book Release Handoff – Operations Runbook

**Status:** Operational procedure; does not itself authorize any public release.

## Purpose

Move an approved book from the private AI BOOK CREATOR / Publishing Engine workspace into the static Book Store with the fewest manual steps while keeping drafts, working files and internal evidence private.

## Systems of record

| Information | System of record | Public? |
|---|---|---|
| Manuscript, research, editorial drafts | Synchronized Google Drive / D:\\AI_BOOK_CREATOR | No |
| Publishing Engine package and build outputs | Private Google Drive project folders | No |
| QA reports, SHA-256, issue log, rights evidence | Private Google Drive project folders | No |
| Website source and public catalogue | GitHub repository `franciscothanh-npd/book-store` | Yes |
| Public book files and catalogue records | GitHub repository `books/BOOK-XXX/`, `books.json` | Yes, after approval |

The repository is public. Hiding a file from the website UI does not make a committed file private.

## Release package structure

For each book, prepare the following privately before any GitHub upload:

```text
PRIVATE_RELEASE_STAGING/
  BOOK-XXX/
    metadata/
      book.json
      description.md
    public-assets/
      cover.png
      book.pdf
      book.epub
      book.docx              # include only if explicitly approved
    internal-evidence/
      BUILD_REPORT.json
      QA_REPORT.docx
      QA_SCREENSHOTS/
      RIGHTS_REGISTER.docx
      SHA256SUMS.txt
```

Only the contents of `public-assets/` and approved public metadata may be copied to the public repository. Never copy `internal-evidence/`, the source manuscript, research notes, private Drive links, personal data, credentials or draft versions.

## Metadata contract

Create one record based on `templates/book.json`. Before it can enter `books.json`, it must include:
- Unique identifier such as `BOOK-001`.
- Final title, author, category, description and language.
- Actual update date in `YYYY-MM-DD` format.
- At least one available public format (PDF, EPUB or DOCX).
- `visibility: "PUBLIC"`.
- `approved: true`, `ownerApproved: true`, `rightsChecked: true`.
- Actual `approvalDate` and a meaningful `rightsNote`.
- Relative repository paths for assets, for example `books/BOOK-001/book.pdf`.

Never use placeholders or mark approval flags true merely to make validation pass. A record with incomplete evidence remains private and out of `books.json`.

## Release gates

1. **Manuscript lock:** identify the exact approved manuscript version and SHA-256.
2. **Production:** run Publishing Engine v1.0.6; retain DOCX/PDF/EPUB and BUILD_REPORT privately.
3. **Human QA:** open every intended format in independent applications; check Vietnamese fonts, pagination, headings, images, tables, links, metadata and EPUB navigation.
4. **Domain review:** complete fact-checking and any Catholic/doctrinal, legal, medical, financial or other specialist review appropriate to the subject.
5. **Rights review:** confirm text, images, fonts, quotations and translations may be publicly distributed in each selected format.
6. **Owner release approval:** obtain explicit approval for the exact title, version, formats, cover, description and public distribution. This runbook is not approval.
7. **Package hygiene:** copy only approved public assets into `books/BOOK-XXX/`; inspect the staged file list to ensure no internal evidence is present.
8. **Catalogue update:** add the approved record to `books.json` and update the public release documentation if needed.
9. **Automated validation:** run:
   ```bash
   python scripts/validate_catalog.py
   python scripts/test_validate_catalog.py
   node scripts/test_frontend.js
   node --check app.js
   ```
   CI also runs desktop/mobile Playwright smoke QA on pull requests.
10. **Review branch:** open a pull request; inspect every changed file and confirm only intended public assets and metadata are included.
11. **Merge and deployment:** merge only after the release-specific Owner approval and successful CI. GitHub Pages deployment/configuration is a separate action requiring separate explicit Owner authorization.
12. **Post-release check:** verify the live catalogue, cover, detail page, reader and each download link. Record deployed commit, URL, timestamp and asset hashes in the private release record.

## No-cost operating model

- Keep the static site on GitHub Pages using the default `github.io` address where eligible and policy-compliant.
- Keep production and temporary files in the synchronized Drive workspace; use its designated `TEMP` folders for disposable working artifacts.
- Do not add a paid server, database, domain, CDN or API dependency without Owner approval.
- A static public website does not provide private accounts, protected downloads, DRM, payments or server-side conversion. Do not add those expectations without a new architecture and cost review.

## Current state at runbook creation

- Website implementation is on `main`.
- Public catalogue `books.json` is intentionally empty.
- Publishing Engine v1.0.6 is the private production baseline; isolated Linux regression suite previously recorded 17/17 PASS. Windows and independent reader checks remain open.
- GitHub Actions validates the catalogue and runs browser smoke tests on pull requests.
- GitHub Pages live deployment has not been verified. Do not describe the site as live until verified.
- No real book is approved for public release by this runbook.

## Rollback

If a release contains an error, stop further promotion, revert the public catalogue/assets to the last approved commit, verify links and catalogue validation, and record the incident privately. Do not overwrite private source manuscripts or internal QA evidence during rollback.
