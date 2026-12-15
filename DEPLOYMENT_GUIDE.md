# Manual deployment guide – GitHub Pages

## Important
Do not enable or perform public deployment until the Project Owner explicitly approves it. The repository is public, so all committed files are already publicly readable at GitHub even if Pages is disabled.

## Preconditions
- The Project Owner approves public deployment.
- The `main` branch contains only the approved website version and approved public assets.
- `python scripts/validate_catalog.py` passes.
- No draft manuscript, private report, confidential data or unapproved media is present in the repository.

## GitHub Pages setup
1. Open the repository: https://github.com/franciscothanh-npd/book-store
2. Select **Settings**.
3. Select **Pages** in the left navigation.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**.
6. Select **Save**.
7. Wait for GitHub Pages to finish its deployment.
8. Open the published URL shown by GitHub Pages. For this repository, the expected project-site address is:
   https://franciscothanh-npd.github.io/book-store/
9. Verify desktop and mobile layout, catalogue loading, search, category filters, detail dialog, reader and every download link.

## Rollback
If a release has a defect:
1. Disable Pages or revert the deployment commit.
2. Restore the last approved website commit.
3. Re-run catalogue validation and browser QA.
4. Record the incident and corrective action before redeployment.

## Scope limits
This is a static website. It does not provide private accounts, paid access, protected downloads, an admin CMS or server-side book processing. Book catalogue updates are made by reviewing and committing changes to `books.json` and the approved public assets.
