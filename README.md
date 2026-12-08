# Satya Tadisetti — Portfolio

A responsive Data & AI engineering portfolio built with React, TypeScript, Vite, and React Three Fiber. Includes an interactive 3D hero, resume-based case studies, conceptual architecture diagrams, career timeline, and downloadable resume.

## Local development

Requires Node.js 22.12+ (Node.js 24 recommended).

```sh
npm ci
npm run dev
```

## Checks and production build

```sh
npm test
npm run build
npm run preview
```

`dist/` contains the static website. The 3D scene is loaded separately; reduced-motion users receive a static illustration. WebGL errors have a static fallback. Native dialogs support keyboard focus containment and Escape dismissal.

## Content updates

Edit `src/data.ts` for case studies, employment, and skills. Introductory copy and contact details are in `src/main.tsx`. Replace `public/Satya_Tadisetti_Resume.pdf` to update the download. Professional work illustrations are conceptual, and outcomes are taken from the supplied resume.

The original resume includes a phone number. The contact section displays email and LinkedIn only.

## GitHub Pages

Target repository: `satyaprakash2206/portfolio-website`.

1. Push the source to the `main` branch of this repository.
2. In repository **Settings → Pages**, select **GitHub Actions** as the build source.
3. The included workflow tests, builds, and publishes the website. A push to `main` automatically updates it.

Expected public URL: https://satyaprakash2206.github.io/portfolio-website/

Assets use relative paths to support the repository subdirectory. Canonical and sharing URLs are configured in `scripts/finalize.mjs`; update that file if the repository or domain changes. Google Fonts are requested over HTTPS, with local system font fallbacks.

No API keys, backend, analytics, or paid services are needed.
