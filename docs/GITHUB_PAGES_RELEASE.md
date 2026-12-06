# GitHub Pages release

Historical reference for the former GitHub Pages hosting profile. The public portfolio is hosted on [Cloudflare Pages](https://maksym-rechyn.pages.dev/). The [GitHub Actions workflow](../.github/workflows/deploy.yml) validates both build profiles and performs no deployment. See the [Cloudflare release guide](CLOUDFLARE_PAGES_RELEASE.md) for publication.

## Local validation

Use Node.js 22.13+ within the 22.x series, or Node.js 24 and above. The current CI workflow uses Node.js 24.23.0 to validate the Cloudflare profile.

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

The former GitHub Pages release verified both the German 404 view and its HTTP status. Vite’s local fallback can return a different status.

## Former deployment workflow

The historical workflow published the validated `dist/` directory on pushes to `main` or manual dispatch. This deployment job has been removed. The current workflow checks pushes and pull requests targeting `main` and supports manual validation.

The former acceptance checks covered direct project routes and reloads, project filters, mobile navigation, image viewers and legal links. Verify that the StudioFlow demo and source links each open their intended external destination.

For the photo comparison browser check, use `checkPhotoLayout(page, base)` from `tests/photo-layout.browser.mjs` with a Playwright page connected to the preview. For a zoom check, use the browser’s zoom controls at 100%, 125%, 150% and 200% and verify the image labels, comparison controls and image dialog.
