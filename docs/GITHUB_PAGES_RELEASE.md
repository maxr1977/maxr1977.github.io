# GitHub Pages release

The German-language portfolio is hosted at [maxr1977.github.io](https://maxr1977.github.io/). The [GitHub Actions workflow](../.github/workflows/deploy.yml) validates and builds the site before deploying the static output to GitHub Pages.

## Local validation

Use Node.js 22.13+ within the 22.x series, or Node.js 24 and above. The workflow uses Node.js 24.

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm audit --audit-level=moderate
npm run audit:repository
npm run check:release
npm run build
npm run preview
```

Use `npm.cmd` in Windows PowerShell if needed. The repository audit checks the public working tree and Git history for sensitive paths, credential patterns and unpublished project data. The release check evaluates the configured release conditions.

## Routing on GitHub Pages

The Vite build uses `/` as its base path. It writes the application shell to `dist/index.html`, produces a directory index for each published case study and the catalogue and legal routes, and emits `dist/404.html` for unknown paths. React Router renders the matching page after loading the shell.

Check the home page and open these paths directly in the preview server:

- `/projekte/`
- `/projekte/studioflow/`
- `/projekte/it-support-lab/`
- `/projekte/photo-restoration/`
- `/impressum/` and `/datenschutz/`

Verify an unknown route on GitHub Pages for both the German 404 view and its HTTP status. Vite’s local fallback can return a different status.

## Continuous deployment

The workflow runs on a push to `main` or via manual dispatch. The build job runs for the portfolio repository on `main` and uploads the validated `dist/` directory. The deployment job publishes that artifact to the `github-pages` environment after the build succeeds.

After an approved deployment, check the deployed URL, direct project routes and reloads, project filters, mobile navigation, image viewers and legal links. Verify that the StudioFlow demo and source links each open their intended external destination.

For the photo comparison browser check, use `checkPhotoLayout(page, base)` from `tests/photo-layout.browser.mjs` with a Playwright page connected to the preview. For a zoom check, use the browser’s zoom controls at 100%, 125%, 150% and 200% and verify the image labels, comparison controls and image dialog.
