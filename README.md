# Abraham Zion — Full-Stack Developer Portfolio

A fast, responsive static portfolio for **Abraham Zion**, a full-stack developer based in Abuja, Nigeria.
The site pairs an editorial "Signal & Slate" visual system with real, source-linked projects across
full-stack products, backend APIs and grounded AI automation.

No frameworks, no runtime dependencies and no build step required to view it — open `index.html`
and it works. Tailwind CSS v4 is only used at development time to compile `assets/css/styles.css`.

---

## Highlights

- **Homepage** with hero, live-style profile code card, tech ticker and snapshot metrics.
- **About** with profile ID card and working principles.
- **Expertise** bento grid covering full-stack product engineering, backend/API design, grounded AI and delivery.
- **Selected work** — eight real projects with filterable cards (Full-stack, AI & automation, Frontend, Backend & CLI), interface/flow/terminal previews, and an open placeholder tile for the next project.
- **Case-study dialog** for every project (keyboard accessible, Esc/backdrop close, focus returns to the trigger).
- **Experience & education** from Talent Nation and Federal University Lokoja, plus engineering defaults and relocation availability.
- **Contact panel** with click-to-copy email, phone, location, social links and a fully client-side validated message form that prepares an email draft.
- **Light / dark theme** remembered in `localStorage`, with no flash of the wrong theme on first paint.
- **CV** — on-screen résumé at `resume.html` and a one-page A4 PDF at `assets/abraham-zion-resume.pdf`.
- **Accessible & resilient** — semantic landmarks, skip link, visible focus rings, `prefers-reduced-motion` support, ARIA state on interactive controls, and a `<noscript>` fallback. Automated axe-core audits pass with zero violations across desktop/mobile and light/dark themes.

## Selected projects

| # | Project | Stack | Source |
|---|---------|-------|--------|
| 01 | **Knowledge Assistant** — RAG assistant that ingests PDF/DOCX/TXT/MD files and streams cited answers | Next.js, TypeScript, Tailwind, OpenAI, local vector index | [knowledge-assistant](https://github.com/abrahamzion01/knowledge-assistant) |
| 02 | **ZAIEON Schools** — school management platform with admin, teacher, student and parent portals | Python, Flask, SQLite, Jinja, Gunicorn, Docker, Pytest | [zaieon-schools](https://github.com/abrahamzion01/zaieon-schools) |
| 03 | **Support Automation Tool** — human-in-the-loop support assistant with explainable routing and offline fallback | Python, OpenAI Responses API, TF-IDF, GitHub Actions | [support-automation-tool](https://github.com/abrahamzion01/support-automation-tool) |
| 04 | **SkyCast Weather** — dependency-free weather dashboard with geolocation and 5-day forecast | HTML, CSS, JavaScript, Open-Meteo | [weather_app](https://github.com/abrahamzion01/weather_app) |
| 05 | **Snake Game** — canvas game with pause/restart, speed ramp and saved high score | HTML5 Canvas, JavaScript, Local Storage | [snake-game-](https://github.com/abrahamzion01/snake-game-) |
| 06 | **ASCII Art Generator** — CLI that renders text as banner art in three styles | Go (standard library only) | [ascii-art](https://github.com/abrahamzion01/ascii-art) |
| 07 | **Portfolio Website** — this site: custom design system, accessible case studies and a client-side contact flow | HTML, Tailwind CSS v4, JavaScript, Vercel | [developers_portfolio](https://github.com/abrahamzion01/developers_portfolio) |
| 08 | **ShopSphere** — responsive e-commerce storefront with category filters, cart drawer and saved theme | HTML, Bootstrap 5, JavaScript | [shopsphere](https://github.com/abrahamzion01/shopsphere) |

Preview mockups inside project cards are labelled as interface/flow/game/terminal previews and are
illustrative — each card links to the real repository for the actual implementation.

## Tech stack

- **Markup:** semantic HTML5 (`index.html`, `resume.html`)
- **Styling:** Tailwind CSS v4 (CLI build) + custom component layer in `src/input.css`
- **Scripting:** vanilla JavaScript (ES2017+), no libraries
- **Fonts:** self-hosted `Manrope`, `Instrument Serif` and `JetBrains Mono` (woff2, `font-display: swap`), embedded as data URIs so they also load over `file://`
- **Icons:** inline SVG sprite (Lucide-style strokes + Simple Icons brand marks)

## Getting started

### Just view it

Double-click `index.html` — it works straight from disk (fonts, styles and scripts are all embedded
or local, with no network requests needed). You can also serve the folder locally:

```bash
# from the portfolio folder
python3 -m http.server 4173
# then visit http://localhost:4173
```

### Work on the styles

The compiled stylesheet `assets/css/styles.css` is committed, so you only need Node.js when you
change `src/input.css` or Tailwind utility classes in the HTML/JS.

```bash
npm install          # installs tailwindcss + @tailwindcss/cli
npm run build:css    # compile + minify styles.css
npm run watch:css    # rebuild on change while developing
npm run serve        # serve at http://localhost:4173
npm run dev          # build once, then serve
```

Tailwind scans `index.html`, `resume.html` and `assets/js/main.js` (see the `@source` lines at the
top of `src/input.css`).

If you replace a font file in `assets/fonts/`, regenerate the embedded font CSS first, then rebuild:

```bash
python3 scripts/embed_fonts.py   # updates src/fonts.css and resume.html
npm run build:css
```

## Project structure

```text
portfolio/
├── index.html                  # Single-page portfolio (all sections + inline SVG sprite)
├── resume.html                 # Print-friendly résumé (matches the PDF)
├── src/
│   ├── input.css               # Tailwind v4 source: tokens, base, components, utilities
│   └── fonts.css               # Generated @font-face rules (base64-embedded woff2 fonts)
├── scripts/
│   └── embed_fonts.py          # Rebuilds src/fonts.css + the resume font block from assets/fonts
├── assets/
│   ├── css/styles.css          # Compiled, minified stylesheet (committed)
│   ├── js/main.js              # Theme, nav, reveal, filters, case studies, form validation
│   ├── fonts/                  # Source woff2 files (Manrope, Instrument Serif, JetBrains Mono)
│   ├── images/
│   │   ├── favicon.svg         # "AZ" monogram mark
│   │   └── og-preview.png      # 1200×630 social preview
│   └── abraham-zion-resume.pdf # One-page A4 CV
├── package.json                # Dev-only scripts + Tailwind devDependencies
├── resume.html                 # Print-friendly résumé source
└── README.md
```

## Editing content

- **Text, projects and links** live directly in `index.html`. Each project card uses
  `data-project-card`, `data-categories` (space-separated filter keys) and `data-case-study` (slug).
- **Filter counts** are hard-coded on the filter buttons (`All 8`, `Full-stack 2`,
-  `AI & automation 2`, `Frontend 4`, `Backend & CLI 3`). Update them if you add or remove a project,
- and adjust the matching `data-categories` values. The "Showing N projects" line is calculated by JavaScript.
  Note: Some projects belong to more than one category, so category counts overlap and do not sum to 8.&#x20;
.
- **Case studies** are defined in the `CASE_STUDIES` object in `assets/js/main.js` (kicker, title, tags,
  challenge, build, highlights, links). The dialog content is built from that object.
- **Design tokens** (colours, shadows, fonts) are CSS custom properties at the top of `src/input.css`.
  Light and dark palettes are both declared there; the contact panel always uses the dark palette via
  the `.theme-dark` class.
- **Theme default:** follows the visitor's OS preference until they use the toggle; the choice is
  stored in `localStorage` under `az-theme`.

## Contact form behaviour

The form is intentionally **static and private**:

1. Fields are validated in the browser as you type/blur and again on submit:
   - name: 2–80 characters, must contain a letter
   - email: valid address format, up to 120 characters
   - subject: 3–100 characters
   - message: 20–1,000 characters, with a live character counter
   - a hidden honeypot field (`#company-website`) silently drops bot submissions
2. Invalid fields show inline messages, set `aria-invalid`, and the first invalid field receives focus.
3. A valid submission does **not** transmit anything. It hides the form, shows a success panel, and
   builds a `mailto:` draft to `abzion2468@gmail.com` with the subject `Portfolio inquiry — {subject}`
   and a body containing the message, name and email. The visitor sends it from their own inbox.

If you later want server-side delivery, wire the form to a service such as Formspree, Basin or
Web3Forms in the submit handler of `assets/js/main.js` — the validation layer can stay as it is.

## Résumé PDF

`assets/abraham-zion-resume.pdf` is generated from `resume.html` with headless Chrome, so edit the
HTML first and regenerate:

```bash
google-chrome --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=assets/abraham-zion-resume.pdf \
  "file://$(pwd)/resume.html"
```

The print stylesheet is tuned for a single A4 page. `resume.html` also has a "Print / Save as PDF"
button and a "Back to portfolio" link.

## Deploying

Everything is static — any host works. Since styles are precompiled, **no build command is required**
on the host.

**Live site:** <https://portfolio-zion-8e4a.vercel.app/>

- **Vercel (current host):** `vercel.json` sets the project to "Other" framework with output
  directory `.` and no install/build command, plus long-lived cache headers for fonts/images and
  security headers. The project is connected to this GitHub repository, so every push to
  `feature/portfolio-setup` (the production branch) deploys automatically. You can also deploy a
  local checkout manually with `npx vercel deploy --prod`.
- **GitHub Pages:** push this folder to a repository, enable Pages → deploy from branch (root).
  Relative asset paths work for both user sites (`username.github.io`) and project sites
  (`username.github.io/repo/`).
- **Netlify / Cloudflare Pages:** publish directory `.`, no build command (or use
  `npm run build:css` as the build command if you prefer to compile remotely).
- **Social previews:** the Open Graph/Twitter tags in `index.html` use the absolute production URL
  (`https://portfolio-zion-8e4a.vercel.app/assets/images/og-preview.png`). If you move to a custom
  domain, update the `canonical`, `og:url`, `og:image` and `twitter:image` tags to match.

## Quality checks performed

- Layout verified in headless Chrome at 320, 360, 390, 768, 820 and 1440 px in light and dark themes —
  no horizontal overflow at any width.
- 70 desktop + 23 mobile interaction checks: theme toggle/persistence, mobile menu (focus, Esc,
  outside click, link navigation), project filters and counts, case-study dialog (open/close/focus
  restore for all eight slugs), copy-email, invalid/valid/reset/honeypot form flows, scroll-spy,
  back-to-top, and no console errors.
- axe-core accessibility audit: 0 violations on desktop light/dark, mobile light, dialog open, and
  form success state. Remaining "incomplete" checks are hero text over a decorative radial gradient;
  those colour pairs were verified manually (all exceed WCAG AA, most exceed 7:1).

## Credits

- Fonts: [Manrope](https://fonts.google.com/specimen/Manrope), [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — SIL Open Font License.
- Icon paths follow the style of [Lucide](https://lucide.dev) (ISC) and brand marks from [Simple Icons](https://simpleicons.org) (CC0).

---

© Abraham Zion. Built with care in Abuja, Nigeria.
