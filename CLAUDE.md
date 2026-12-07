# CLAUDE.md

This file provides guidance for working on the personal-portfolio project.

## 1. Project Brief

A personal portfolio website built by the user (a software engineer) for two purposes:
- To showcase projects and technical skills to interviewers when applying for IT / software engineering jobs.
- To serve as a long-term learning project for building application.

The site is intended to be publicly hosted (not just run locally) once ready.

The whole site lives in `web/` — a React + TypeScript SPA built with Vite, plus one Vercel serverless function (`web/api/chat.ts`) for the "Ask Jia Qian" chatbot. The folder was renamed from `frontend/` because it holds both; the Vercel project's Root Directory must be `web`.

## 2. Repository Structure

```
CLAUDE.md
LICENSE                 - All Rights Reserved: viewable, but no permission to copy/reuse code or content
README.md               - public-facing overview (features, run, deploy); keep it accurate
docs/                   - screenshots used by README.md
web/
  api/chat.ts           - POST /api/chat: Claude API call (server-side only; key in env ANTHROPIC_API_KEY)
  api/_lib/             - knowledge.ts (load + retrieve(), the RAG swap point), prompt.ts (system prompt/guardrails), rateLimit.ts
  knowledge/*.md        - the chatbot's ONLY source of facts; <!-- comments --> are stripped (use them for TODOs)
  eval/                 - questions.json (22 cases) + run.ts (`node eval/run.ts` against `npx vercel dev`)
  vercel.json           - SPA rewrite (excludes /api/), ships knowledge/ with the function
  tsconfig.api.json     - type-checks api/ and eval/ (Node ESM: relative imports end in .js)
  index.html            - page title ("jiaqian") + favicon links
  public/               - static files served as-is, at the site root
    img/                - images (WebP; see Conventions)
    models/main.glb     - the 3D character used by the Hero section
    resume/cheejiaqian_Resume.pdf - the file behind the "Resume" download button (its file name IS the download name; keep it equal to RESUME_FILENAME in Navbar.tsx)
    favicon.png, apple-touch-icon.png
  src/
    main.tsx, App.tsx   - entry; App picks the page from the URL
    pages/              - HomePage (all home sections), ProjectsPage (/projects)
    components/         - one folder-less component per file (+ its .css)
    content/siteContent.ts  - ALL site text/data (typed); edit content here
    hooks/, lib/        - useTimelineScroll, the small router (lib/router.ts), chatClient.ts, chatLimits.ts (shared by browser + api)
    three/              - React Three Fiber scene (Hero 3D character)
    index.css           - design-token CSS variables + shared classes
```

## 3. Frontend

- Framework/tooling: React 19, TypeScript, Vite 8, ESLint. 3D: three, @react-three/fiber, @react-three/drei.
- Pages: `/` (Hero, About, Work, Projects, Contact), `/projects` (all projects) and `/play` (Tic-Tac-Toe vs an unbeatable minimax AI — `src/lib/ticTacToe.ts`). Routing is a small custom History-API router in `src/lib/router.ts` (no react-router). The hosting must serve `index.html` for every path, otherwise opening `/projects` or `/play` directly returns 404 (on Vercel, `web/vercel.json` does this).
- Content lives in `src/content/siteContent.ts`; components read from it instead of hardcoding text. Adding a project = one new entry there (with a unique `slug`).
- Key paths: `web/src/App.tsx`, `web/src/main.tsx`, `web/src/content/siteContent.ts`

## 3b. Chatbot ("Ask Jia Qian")

- Model `claude-haiku-5-5`, `effort: low`, `max_tokens` 600 — chosen for the USD 5 budget. Full-context approach: all knowledge goes in the system prompt with a `cache_control` breakpoint; keep that prefix byte-identical (sorted files, nothing per-request in `system`). Planned upgrade: RAG by changing only `retrieve()` in `api/_lib/knowledge.ts` (put retrieved chunks in the user message, not `system`).
- Cost guards: per-IP in-memory rate limit (10/min, 40/day; skipped under `vercel dev`), 500-char messages, last 6 messages sent, Console spend limit as the hard backstop.
- UI: `ChatWidget` (mounted in App.tsx on every page, bottom-right), avatar per state: `/img/chat-idle.webp`, `chat-thinking.webp` (waiting), `chat-typing.webp` (streaming). Assistant text is rendered by `ChatText` (no `dangerouslySetInnerHTML`). Widget text lives in `siteContent.chat`.
- Never invent facts in `knowledge/`; the user fills the TODOs.

## 4. Conventions / Notes

- Images: use WebP (same dimensions, quality ~82, keep transparency for cut-outs). Reference them from `public/` with an absolute path (`/img/name.webp`) and make the filename's case match exactly — the Vite dev server and Linux hosts are case-sensitive, so a mismatch silently returns `index.html` instead of the image. Delete the PNG original after converting.
- Full-screen 3D canvas vs touch scrolling: the scene's controls put `touch-action: none` on the canvas wrapper, which stops a finger that starts on the canvas from scrolling the page. Hero.css overrides it to `pan-y` for touch devices (`@media (pointer: coarse)`); keep that if the 3D wrapper changes. Test touch scrolling with real touch events, not `window.scrollTo`.
- Shared page background: the two fixed lime glows are the `AmbientGlow` component and should appear on every page. Put it before the page content and give that content `position: relative; z-index: 1` so it sits in front.
- Responsive design: any visual layout change must be checked across multiple
  viewport widths (e.g. laptop ~1440px, common desktop ~1920px, larger
  monitor ~2560px+), not just the width of whichever screen it was built on.
  Prefer relative units (`vw`/`vh`/`%`, `clamp()`) over fixed `px`/`rem` for 
  sizes and positions in layouts that need to hold up across screen sizes.
  Verify visually (e.g. via a headless browser screenshot at a few widths)
  before considering a UI change done.
- (To be expanded as conventions are established.)

## 5. Status / Caveats

- The site is live on Vercel (https://cheejiaqian.vercel.app), deployed automatically on every push to `master`. Feature-complete; future updates are optional.
- Resume, GitHub and LinkedIn links are real; project video demos are Google Drive links whose sharing permission the owner must keep set to "anyone with the link".
- Do not assume features exist beyond what is present in the code.

## 6. Learning / Development Approach

- This is a long-term learning project as well as a production-style personal portfolio.
- Explain important implementation decisions and relevant concepts when introducing new features.
- Explain important code changes in a way that helps the user understand the implementation, rather than simply generating code.
- Prefer the existing technology stack unless there is a clear reason to change it.
- Avoid unnecessary over-engineering.

## 7. Language

- Communicate with the user primarily in Mandarin Chinese for explanations.
- Keep all professional/technical terms in English (e.g., tool names, commands, frameworks, git terminology) — do not translate them into Chinese.
- Keep code, variable names, class names, function names, file names, API paths, and technical identifiers in English.
- Technical terms can remain in English when they are clearer or commonly used that way.

## 8. Change & Approval Rules
- Do not install new dependencies, change the architecture, remove existing files, or modify major configuration without approval.
- Do not overwrite working code unnecessarily.

## 9. Code style
- Need reuseable and clean code

## 10. DESIGN SYSTEM
- dark theme, finalized. Define these as CSS custom properties (e.g. in `index.css` or a theme constants file) and use them consistently — don't introduce ad-hoc colors elsewhere:
- Overall mood: "dopamine" energy inside a dark, tech-feeling shell — bright lime/orange pops with glow effects against near-black, matching the character's own playful illustration style (stickers, alien emoji, lightning bolt motifs), not a moody/cyberpunk look — the dark background is a stage for the bright colors, not the point in itself.

| Role | Name | Hex |
|---|---|---|
| Background | Deep Charcoal | `#111111` |
| Surface / Card | Dark Gray | `#1A1A1A` |
| Primary | Dopamine Lime | `#A8E63A` |
| Primary Hover | Bright Lime | `#B8F04A` |
| Accent | Tech Orange | `#FF8A1E` |
| Text Primary | Soft White | `#F5F5F2` |
| Text Secondary | Cool Gray | `#A6A6A0` |
| Border | Dark Border | `#303030` |
| Tech Accent | Neon Green | `#8DFF3F` |



