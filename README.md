# AI BOOK CREATOR ULTIMATE – Digital Book Store

**Purpose:** Thư viện sách trực tuyến – Knowledge, Faith & Wisdom.

## Website features
- Vietnamese-first responsive landing page.
- Search by title, subtitle, author, category, description and tags.
- Category filters and sorting.
- Book detail dialog.
- Optional online reading link (opens in a separate tab).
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
- `PUBLISHING_ENGINE_INTEGRATION.md` – controlled handoff from the local Publishing Engine to the public catalogue.

## Security and publication rules
This is a static site in a public GitHub repository. It has no authentication, private file storage, or protected downloads. A file committed to this repository can be accessed by the public even if the website does not display a link to it.

Only place assets in this repository after manuscript QA, rights review and explicit Project Owner approval for public release. Never commit internal drafts, private manuscripts, confidential review reports, build reports, rights registers, personal data or private Drive links.

The front-end also filters records unless all of these are true:
- `visibility === "PUBLIC"`
- `approved === true`
- `ownerApproved === true`
- `rightsChecked === true`
- `approvalDate` is recorded
- `rightsNote` documents the rights review outcome

This front-end filter is a usability safeguard, not access control. It does not make unapproved files private.

## Publishing Engine baseline
The local Windows Publishing Engine v1.0.4 is the current tested handoff package. The Project Owner reported 13/13 automated regression tests PASS and a successful DOCX/PDF/EPUB fixture build. See `PUBLISHING_ENGINE_INTEGRATION.md` for scope and limitations. This is not an approval to publish any book.

## Validate the catalogue
Run from the repository root:

```bash
python scripts/validate_catalog.py
python scripts/test_validate_catalog.py
node scripts/test_frontend.js
# Browser smoke QA (requires Playwright + Chromium)
npm install --no-save playwright@1.56.1
npx playwright install chromium
node scripts/browser_smoke.cjs
```

The catalogue validator and its Python regression tests use only the standard library. The frontend regression tests use Node.js and check publication gates, ISO dates, HTML escaping and unsafe resource URLs. The browser smoke suite uses Playwright/Chromium to check catalogue filtering, search, detail dialog, reader navigation and mobile overflow; CI runs this suite automatically. Run the Publishing Engine's separate integration suite from its extracted package folder; it requires the dependencies in that package's requirements.txt.

## Local preview
Open `index.html` using a local static server so that `fetch("./books.json")` works. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment
GitHub Pages deployment is not enabled by this change. Follow `DEPLOYMENT_GUIDE.md` only after the Project Owner has explicitly approved public deployment.
