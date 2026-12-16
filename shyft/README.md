# Shyft Studio Builder — AI website builder for business owners (no prompts)

## Run
```
node seed.js     # creates demo site at /s/demo-chai-house
node server.js   # http://localhost:3000   (Node 18+, zero npm dependencies)
ANTHROPIC_API_KEY=... node server.js   # optional: Claude writes the copy
```

## Architecture decisions
- **System asks, owner taps.** `engine.js` is a gap-driven planner over weighted slots. It always asks the highest-value missing slot, adapts options to the industry (chips, not text), validates input, and drives the progress bar from slot weights.
- **LLM where judgment is needed, code where it must be reliable.** Claude writes headline/sub/about only. Output is JSON-schema checked, has a 12s timeout, and falls back to deterministic templates, so the product never fails because a model did.
- **Renderer is pure.** `render.js` turns profile + copy into one self-contained HTML file (no JS framework, no build) — hostable anywhere, downloadable by the owner, SEO meta included.
- **Day-to-day operation.** Sessions persist server-side and the browser remembers its session ID (resume after closing the tab), atomic JSON writes, per-IP rate limiting, body-size caps, friendly errors that say how to fix things.
- **Handover.** Live URL, WhatsApp share, HTML download; every CTA on the site opens the owner's WhatsApp.

## Templates and editing
Three templates (Classic, Menu, Gallery). Owners can edit text, colour, photos, products and contact details.

## Stack and why
Node `http` + vanilla JS: runs anywhere in one command, easy to read in the review call. JSON store is a deliberate stand-in for Postgres/SQLite.

## Known limitations
JSON file storage (single process); no logo upload; no login (editing works only in the same browser); subdomain URL is cosmetic (path-based locally); category list is fixed (21 industries); template fallback copy is generic.

## AI tool usage
Built with Claude; add your exported chat history alongside this repo.

## Deploy (Render)
Push to GitHub, then Render → New → Blueprint (uses `render.yaml`) or New → Web Service with start command `npm start`.
Optional env var: `ANTHROPIC_API_KEY` (without it, copy falls back to templates). Health check: `/healthz`.
Docker: `docker build -t shyft . && docker run -p 3000:3000 shyft`. Tests: `npm test`.

## What makes it different
- Design DNA: vibe and business name choose fonts, colour, hero layout and section order; owners can reshuffle.
- Live open/closed status (India time), WhatsApp order list, printable QR counter poster at `/s/<slug>/poster` (loads qrcodejs from cdnjs).
- Note: Render's free plan has an ephemeral disk, so published sites are lost on restart or redeploy. Production needs a real database.
