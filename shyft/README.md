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
Node `http` + vanilla JS. Production uses PostgreSQL (`DATABASE_URL`) through `pg`; local development falls back to an atomic JSON file.

## Known limitations
Owner OTP login and role-based editor access are not yet implemented. Photo uploads are currently stored inline as image data in the profile; production should move these to object storage (Cloudinary or S3). Analytics currently count public page views and WhatsApp link taps; protect the stats endpoint with owner authentication before exposing owner dashboards.

## AI tool usage
Built with Claude; add your exported chat history alongside this repo.

## Deploy (Render)
Push to GitHub, then Render → New → Blueprint (uses `render.yaml`). The blueprint provisions a paid persistent PostgreSQL database and injects `DATABASE_URL`; do not remove this database or replace it with a free ephemeral disk.
Optional env var: `ANTHROPIC_API_KEY` (without it, copy falls back to templates). Health check: `/healthz`.
Docker: `docker build -t shyft . && docker run -p 3000:3000 shyft`. Tests: `npm test`.

## What makes it different
- Design DNA: vibe and business name choose fonts, colour, hero layout and section order; owners can reshuffle.
- Live open/closed status (India time), WhatsApp order list, printable QR counter poster at `/s/<slug>/poster` (loads qrcodejs from cdnjs).
- Published sites, sessions, and analytics are stored in PostgreSQL when `DATABASE_URL` is configured. Local runs use `data/db.json` only as a development fallback.
