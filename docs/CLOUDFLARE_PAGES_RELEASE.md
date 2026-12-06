# Cloudflare Pages release

Cloudflare Pages hosts the production portfolio at [maksym-rechyn.pages.dev](https://maksym-rechyn.pages.dev/). The public GitHub repository `maxr1977/maxr1977.github.io` provides source code and CI. The workflow checks both build profiles. Production deployments are started manually on Cloudflare after CI succeeds.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Source | Connect the existing public GitHub repository only |
| Project name | `maksym-rechyn` |
| Framework preset | React (Vite) |
| Production branch | `main` |
| Root directory | Leave blank for the repository root |
| Build command | `npm run build:cloudflare` |
| Build output directory | `dist` |
| Build system | Version 3 |
| Node.js | Set `NODE_VERSION=24.23.0` |
| Dependency installation | Set `SKIP_DEPENDENCY_INSTALL=1` so the build script runs `npm ci` |
| Indexing | Set `PORTFOLIO_INDEXING=off` |
| Automatic production builds | Disabled |
| Preview branches | None |

The confirmed project URL is `https://maksym-rechyn.pages.dev/`. If the hostname changes, update the expected and confirmed URLs, the German notice and the hostname bound to its approval record.

The existing GitHub App connection provides access to the public repository. Keep automatic production builds disabled. Push only the reviewed public export. Wait for successful GitHub Actions CI on the exact commit at the head of `main`, then trigger the existing production Deploy Hook once. Keep the hook URL private.

## Checks and the release gate

Run `npm run check:release:cloudflare` to see the Cloudflare release status. The profile records the confirmed hostname and the owner’s approval of the German privacy notice. Publication requires a separate owner decision. The gate blocks both the npm build and direct use of `build/vite.cloudflare.ts` until the corresponding record in `build/cloudflareRelease.ts` is complete.

The reviewed notice includes its German display date, the exact HTTPS URL in its scope section and the complete privacy content. The approval hash covers the full structured notice in `src/data/cloudflareNotice.ts` and the confirmed URL through `cloudflareNoticeHash`. Changes require a new approval record. Resolve the mandatory settings and privacy checks in `preDeploymentOpenItems` before release. Run hosted HTTPS and browser checks after deployment. Keep Cloudflare indexing off. The legacy build profile retains its own approved legal copy.

A permitted Cloudflare build installs from the lockfile, type-checks, lints, runs the test suite, audits dependencies, audits the public source and full Git history, checks the release and builds the static site. The hosted build requires Cloudflare’s production branch to be main and its deployment SHA to match the clean Git checkout. It fetches branches and tags directly from the canonical public GitHub URL, completes shallow history, and requires HEAD to match the current public main. Detached HEAD and provider-specific origin metadata are supported. Local builds still require the independent public checkout and its approved origin. An incomplete history blocks publication. The build does not require user-supplied Cloudflare credentials or runtime bindings.

## Routing and verification

The build uses `/` as its base and emits directory indexes for the seven public routes. Keep the root `404.html` so unknown paths return HTTP 404. Upload only `dist`. The noindex settings are emitted only by the Cloudflare profile.

On the authorized HTTPS deployment, verify:

- Direct navigation and reload for the home page, project catalogue, three case studies, Impressum and Datenschutzerklärung.
- Directory redirects and catalogue query parameters. An unknown page and an unknown project must return HTTP 404 and show the German 404 view.
- Both StudioFlow links, the mobile menu, keyboard focus, the comparison slider and image dialog.
- The Cloudflare privacy notice, HTTPS, noindex, console errors, requests, response cookies and browser storage.
- For a legal revision, verify that the deployed German notice matches the approved text and that the deployment reports the reviewed commit.

Use the project's Playwright browser checks with the approved deployment URL. Review the export and public Git diff before changing deployment settings. Keep the independent public history and the private workspace separate.

## Cloudflare documentation

- [Git integration and the first deployment](https://developers.cloudflare.com/pages/get-started/git-integration/)
- [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
- [Build image and Node.js selection](https://developers.cloudflare.com/pages/configuration/build-image/)
- [Branch deployment controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)
- [Static routing and 404 handling](https://developers.cloudflare.com/pages/configuration/serving-pages/)
