# Maksym Rechyn — Digital & Creative

Maksym Rechyn’s German-language portfolio brings together web development, IT support and photographic restoration. View the [live portfolio](https://maksym-rechyn.pages.dev/) or run the site locally to explore its implementation. Cloudflare Pages hosts the public portfolio. GitHub provides the source code and continuous integration.

## Selected work

| Case study | What you can explore |
| --- | --- |
| [StudioFlow](https://maksym-rechyn.pages.dev/projekte/studioflow/) | A React and TypeScript frontend demo for a photography studio, with a dashboard, customer management and order management. The [live demo](https://studioflow-demo.pages.dev/) runs on fictional data in the browser. The [demo source](https://github.com/maxr1977/studioflow-demo) is available separately. |
| [IT Support Lab](https://maksym-rechyn.pages.dev/projekte/it-support-lab/) | A personal lab documenting Windows and Linux administration, network troubleshooting, backup and recovery. |
| [Historical Photo Restoration](https://maksym-rechyn.pages.dev/projekte/photo-restoration/) | An interactive comparison of a historical scan, a manual Adobe Photoshop restoration and a separate AI-assisted reconstruction. |

The home page introduces Maksym’s background and areas of work. The project catalogue at `/projekte` groups case studies by discipline. Each case study has a direct URL, and the footer links to the German legal pages.

## Technology

- React, TypeScript, Vite and React Router
- CSS Modules, shared design tokens and locally served images
- Static hosting on GitHub Pages with directory indexes for project and legal routes
- Node.js test runner and ESLint for automated checks

## Run locally

Use Node.js 22.13+ within the 22.x series, or Node.js 24 and above.

```bash
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:5173/). In Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

The build produces `dist/`. The preview server normally listens on [port 4173](http://127.0.0.1:4173/).

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/app/` and `src/pages/` | Shared layout and page routes |
| `src/features/` | Home page, catalogue, case studies and photo comparison |
| `src/data/` | German site and project content |
| `build/` | Vite plugins for project publication and static routing |
| `public/media/projects/` | Media approved for the published case studies |
| `tests/` | Automated tests and the photo layout browser check |

See the [GitHub Pages release guide](docs/GITHUB_PAGES_RELEASE.md) for the current host and the [Cloudflare Pages release guide](docs/CLOUDFLARE_PAGES_RELEASE.md) for the separately gated build profile.
