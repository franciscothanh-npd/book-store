# AI BOOK CREATOR ULTIMATE – Digital Book Store

**Purpose:** Thư viện sách trực tuyến – Knowledge, Faith & Wisdom.

## Website features
- Vietnamese-first responsive landing page.
- Search by title, subtitle, author, category, description and tags.
- Category filters and sorting.
- Book detail dialog.
- Optional online reader link.
- PDF, DOCX and EPUB download links.
- Empty catalogue state until approved books are added.
- Public catalogue filter requires explicit public visibility, owner approval and rights review.

## Repository structure
- `index.html` – website shell and accessible page structure.
- `styles.css` – responsive visual system.
- `app.js` – catalogue loading, filtering, details and reader.
- `books.json` – public catalogue (currently empty by design).
- `book.schema.json` – metadata schema for public book records.
- `templates/book.json` – draft metadata template.
- `scripts/validate_catalog.py` – pre-release catalogue validator.
- `PUBLISHING_WORKFLOW.md` – release governance and owner-approval procedure.
- `DEPLOYMENT_GUIDE.md` – manual GitHub Pages deployment steps.
- `PUBLISHING_ENGINE_INTEGRATION.md` – controlled handoff from local DOCX/PDF/EPUB production to the public catalogue.

## Security and publication rules
This is a static site in a public GitHub repository. It has no authentication, private file storage, or protected downloads. A file committed to this repository can be accessed by the public even if the website does not display a link to it.

Only place assets in this repository after manuscript QA, rights review and explicit Project Owner approval for public release. Never commit internal drafts, private manuscripts, confidential review reports, personal data or private Drive links.

The front-end also filters records unless all of these are true:
- `visibility === "PUBLIC"`
- `approved === true`
- `ownerApproved === true`
- `rightsChecked === true`
- `approvalDate` is recorded
- `rightsNote` documents the rights review outcome

This front-end filter is a usability safeguard, not access control. It does not make unapproved files private.

## Validate the catalogue
Run from the repository root:

```bash
python scripts/validate_catalog.py
python tests/test_publishing_engine.py
```

The catalogue validator uses only Python's standard library and checks metadata, duplicate IDs, owner-approval evidence, rights-review evidence, date format, URL safety and local asset existence. The Publishing Engine integration test suite requires its Python dependencies and checks build outputs, EPUB integrity, hash reporting and overwrite protection.

## Local preview
Open `index.html` using a local static server so that `fetch("./books.json")` works. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment
GitHub Pages deployment is not enabled by this change. Follow `DEPLOYMENT_GUIDE.md` only after the Project Owner has explicitly approved public deployment.
