# Chee Jia Qian — Personal Portfolio

An interactive personal portfolio built with **React, TypeScript and Three.js**. It features a draggable 3D character in the hero, a scroll-driven work timeline, a project gallery and an **"Ask Jia Qian" AI chatbot** — all fed from typed content files.

**Live site:** <https://cheejiaqian.vercel.app>

![Home page](docs/home.webp)

![Projects page](docs/projects.webp)

## Features

- **Interactive 3D hero** — a GLB character rendered with React Three Fiber. It rotates on its own, can be dragged to orbit like a figurine, and resumes rotating a few seconds after release. The render loop pauses while the hero is off-screen, and the pixel ratio is capped, to keep scrolling smooth.
- **Scroll-driven timeline** — the Work section draws a line and a glowing dot as you scroll, and lights up each entry when the dot reaches it. Progress is written to CSS variables so the page does not re-render on every frame.
- **Project gallery** — three previews on the home page (with "Read more"), and a dedicated `/projects` page listing every project.
- **Content in one place** — all text, skills, projects and links live in `web/src/content/siteContent.ts`, not in the components.
- **Small custom router** — client-side navigation on the History API (`web/src/lib/router.ts`), with hash links that scroll to the right section or project. No routing library.
- **Responsive** — layouts use `vw` / `clamp()` and were checked from phone widths up to 2560px.
- **Fast images** — all pictures are WebP (about 100 KB each instead of 1–2 MB PNGs).
- **"Ask Jia Qian" AI chatbot** — a floating chat widget that answers visitors' questions about me, streaming the answer word by word. A Vercel serverless function (`web/api/chat.ts`) calls the Claude API (Claude Haiku) with the knowledge base in `web/knowledge/*.md` as its only source of facts, using prompt caching, per-IP rate limiting and input limits to keep cost low. The API key stays on the server.
- **Downloadable resume** — the navbar's Resume button downloads `web/public/resume/cheejiaqian_Resume.pdf`.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, TypeScript |
| 3D | three, @react-three/fiber, @react-three/drei |
| Build & tooling | Vite 8, ESLint |
| Styling | Plain CSS with design tokens (CSS custom properties) |
| AI chatbot | Claude API (`@anthropic-ai/sdk`), Vercel Serverless Functions |

## Getting started

**Requirements:** Node.js 22.18+ (or 24) and npm.

```bash
git clone https://github.com/jiaqian2004/personal-portfolio.git
cd personal-portfolio/web
npm install
npm run dev
```

Then open <http://localhost:5173>.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build the site into `web/dist` |
| `npm run preview` | Serve the production build locally (port 4173) |
| `npm run lint` | Run ESLint |

All commands run from the `web/` folder.

### Running the chatbot locally

`npm run dev` serves only the site; the chat widget then shows a friendly "couldn't reach the server" message. To run the `/api/chat` function too, use the Vercel CLI:

1. Create an API key in the [Claude Console](https://platform.claude.com) and set a spend limit there.
2. In the Vercel project, add the environment variable `ANTHROPIC_API_KEY` for **Production** and **Development**.
3. From `web/`: `npx vercel login`, `npx vercel link`, then `npx vercel dev` and open <http://localhost:3000>.

Never put the key in code or in a `VITE_`-prefixed variable (those are bundled into the browser).

### Evaluating the chatbot

`web/eval/questions.json` holds 23 test questions, including questions whose answers are *not* in the knowledge base (to catch made-up facts) and prompt-injection attempts. With `npx vercel dev` running:

```bash
node eval/run.ts
```

It prints automatic checks and writes a report to `web/eval/results/` for a manual pass/fail review (one run costs about USD 0.01).

## Project structure

```
web/
├── api/
│   ├── chat.ts              POST /api/chat — serverless function calling the Claude API
│   └── _lib/                Knowledge loading, system prompt, rate limit ("_" = not a route)
├── knowledge/               The chatbot's facts, one Markdown file per topic
├── eval/                    Chatbot test questions + runner
├── index.html
├── public/                  Static files, served from the site root
│   ├── img/                 Images (WebP)
│   ├── models/main.glb      3D character for the hero
│   ├── resume/cheejiaqian_Resume.pdf   File behind the Resume button
│   └── favicon.png, apple-touch-icon.png
└── src/
    ├── pages/               HomePage, ProjectsPage
    ├── components/          Hero, About, Work, Projects, Contact, Navbar, ...
    ├── content/siteContent.ts   All site content (typed)
    ├── hooks/               useTimelineScroll
    ├── lib/                 History API router, chat client + shared chat limits
    ├── three/               3D scene (React Three Fiber)
    └── index.css            Design tokens and shared styles
docs/                        Screenshots used in this README
```

## Editing the content

Almost everything you see on the site is data in `web/src/content/siteContent.ts`.

- **Add a project:** append an entry to `projects` with a unique `slug`, a `category`, a `stack`, a `description`, an optional `image` and a list of `links` (`demo` or `github` with an `href`, or `chat` — a button that opens the chat widget). It appears on `/projects` automatically; the home page shows the first three.
- **Add or change an image:** put a `.webp` file in `web/public/img/` and reference it as `/img/your-file.webp`. Keep the file name's capitalisation identical to the reference — the dev server and Linux hosts are case-sensitive.
- **Change the resume:** replace `web/public/resume/cheejiaqian_Resume.pdf`. Keep the file name identical to `RESUME_FILENAME` in `web/src/components/Navbar.tsx`: the name visitors save it as comes from the file name (hosts like Vercel send it in a `Content-Disposition` header, which browsers prefer over the link's `download` attribute).

## Editing the chatbot's knowledge

The chatbot only knows what is written in `web/knowledge/*.md`. Edit those files in plain Markdown; anything inside `<!-- HTML comments -->` is stripped before it reaches the model, so comments are safe for TODOs. The repository is public, so only write what anyone may read.

## Deployment

The site is deployed on Vercel: `web/dist` is the static site and `web/api/` holds the serverless function behind the chatbot. (Without the chatbot, the static build would run on any static host.)

- **Root directory:** `web`
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `ANTHROPIC_API_KEY` (Production)
- **Single-page-app fallback:** the host must serve `index.html` for every path. Without it, opening `/projects` directly returns a 404 (navigating there from the home page still works). This repo already contains `web/vercel.json` for Vercel (it also keeps `/api/*` out of the fallback and ships `knowledge/` with the function). Netlify needs a `_redirects` file containing `/* /index.html 200`; Cloudflare Pages does this by default.

## License

Copyright © 2026 Chee Jia Qian. All rights reserved.

This repository is public so it can be viewed as a portfolio. The code and the content (résumé, photographs, character artwork, 3D model and text) may not be copied, reused or redistributed without my written permission. See [LICENSE](LICENSE).

## Contact

- Email: [jiaqian0711@gmail.com](mailto:jiaqian0711@gmail.com)
- GitHub: [github.com/jiaqian2004](https://github.com/jiaqian2004)
- LinkedIn: [linkedin.com/in/jia-qian-chee-972675291](https://www.linkedin.com/in/jia-qian-chee-972675291/)
