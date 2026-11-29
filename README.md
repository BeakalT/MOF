# MoF website and administration

The public website of the Ministry of Finance and the admin where staff manage it.
Next.js 16 (App Router) + Payload CMS 3. PostgreSQL in production, SQLite for the local demo.

| Document | For |
|---|---|
| `HANDBOOK.md` | Editors and administrators: how to use the admin |
| `ARCHITECTURE.md` | Developers: how it is built and why |
| `RUNBOOKS.md` | Operators: deploy, back up, restore, rotate keys, handle incidents |
| `LAUNCH-READINESS.md` | Owners: what is done, what is open, who decides |

## Run it locally (demo, SQLite)
```bash
bash run.sh               # first run: installs, saves images, imports the content, builds; then http://localhost:3200 (admin at /admin)
npm run dev               # development server on :3200 once the database exists
```

## How the public site is built
The design was made in Figma Make (Vue). It is ported to React **mechanically**, so it stays identical:
- `src/site/design/*.tsx|css` are generated from the design's `.vue` files by `tools/port/vue2react.mjs`
  (templates become JSX, scoped styles keep their exact selectors, the script logic runs on a small Vue-style
  state layer in `vue-compat.tsx`). Do not hand-edit them; change the design and re-run the port.
- Deliberate changes to the design (performance, accessibility, local images) are listed in `tools/port/patch_src.py`.
- `src/lib/site-content.ts` is the only door between the CMS and the design: it reads published content
  from Payload and shapes it exactly as the design expects (`src/lib/content-shape.ts`), cached in memory and
  cleared on every publish.
- Each page receives only what it needs; the site-wide index (search, home lists) loads from `/site-data/index`.
- A pixel comparison against the design build (`tools/port/pdiff.js`) must show no differences before release.

## Content
- `scripts/import-mofed.ts` loads `src/site/data/*.json` (captured from www.mofed.gov.et) into the CMS. Re-runnable.
- `scripts/fetch_images.py` saves every image to `public/img/` so the site loads nothing from other servers.

## Quality gates
| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript, strict mode |
| `npm run lint` | ESLint (0 errors required; warnings are ratcheted down in CI) |
| `npm run test:unit` | Pure logic: client IP, env validation, passwords, uploads, CSV, dashboard by role |
| `npm run test:payload` | Two-step approval, addresses, trash, the full role permission matrix, notifications, recovery codes (talks to the database) |
| `npm run test:api` | Sign-in, two-factor, lockout, rate limits, four-eyes publishing, uploads, mail (needs the site running on :3200) |
| `npm run test:e2e` | Browser: WCAG 2.2 AA on every public page (desktop + phone), security headers, health, rate-limit spoofing |
| `npm run test:all` | All of the above |

CI (`.github/workflows/ci.yml`) runs the same gates on PostgreSQL for every change, plus dependency and secret scanning and a container build.

## Configuration
Every setting is an environment variable; see `.env.example`. The app **refuses to start** with a missing or weak `PAYLOAD_SECRET`, a non-https `SITE_URL`, or no SMTP in production.
