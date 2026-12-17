# Shyft Studio Builder — Zero-Prompt AI Website Builder for Business Owners

An AI-powered website builder built for non-tech-savvy business owners: **the system does the asking, the owner just taps**. Within ~2 minutes, a business walks away with a live, bilingual, mobile-ready website, pre-seeded catalog, WhatsApp order/booking cart, printable QR counter standee, and a day-to-day Owner Command Center.

## Quick Start (Local)
```bash
npm install
npm run seed     # optional: seeds demo-chai-house, demo-glow-salon, demo-care-clinic (also auto-seeded on boot)
npm start        # http://localhost:3000
npm test         # runs unit & integration test suite
```

Optional AI Copy Providers (works 100% offline/zero-key via the built-in industry synthesizer if unset):
```bash
ANTHROPIC_API_KEY=... npm start
# or GEMINI_API_KEY=... npm start
# or OPENAI_API_KEY=... npm start
```

## Architecture Decisions & AI Engineering Design

1. **Gap-Driven Adaptive Planner (`engine.js`, `catalog.js`)**
   - Weighted slot model (`identity`, `offering`, `trust`, `conversion`) asks the highest-value missing slot next and adapts options to the selected business mode (`food` / `retail` vs `booking` / `service`).
   - Computes a live **Site Readiness Score** and unlocks **"Skip to Studio"** at >=70% once core identity + WhatsApp conversion slots are filled.
   - Auto-seeds a **Starter Catalog** (realistic priced items/services per industry) and quick signature chips so owners never face a blank page or write descriptions from scratch.
   - Exposes an optional **"AI Brain" Trace** drawer in the studio so technical reviewers can inspect slot selection rationale, queue order, Design DNA pairing, and synthesis latency.

2. **Tiered AI Copy Synthesis with Strict Guardrails (`engine.js`)**
   - **During live interview preview**: runs deterministic zero-latency synthesis (`previewOnly: true`) so every tap updates the live iframe in milliseconds without burning LLM tokens or latency.
   - **In Studio / Copy Refresh / Publish**: invokes `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY` (with 12s `AbortSignal.timeout`), extracts JSON safely, validates field types and character bounds, and falls back seamlessly to the tone-aware local synthesizer (`warm`, `crisp`, `festive`).

3. **Deterministic Design DNA + Bespoke SVG Fallback (`dna.js`, `render.js`)**
   - Combines `vibe` + `name` + `industry` + `look` counter into curated Google Font pairings, contrast-safe palettes, corner radii, hero compositions, and section ordering across **4 templates** (`Classic`, `Menu`, `Gallery`, `Spotlight`).
   - When an owner has no photos ready, `render.js` generates bespoke layered SVG hero artwork using their brand palette, monogram, and signature callout — eliminating ugly empty boxes.
   - Outputs a **single self-contained HTML file** (zero JS frameworks, inline CSS/JS, LocalBusiness JSON-LD, Google Maps directions, English/Hindi toggle, live IST open/closed badge, and WhatsApp order/booking cart).

4. **Day-to-Day Operations & Handover (`server.js`, `public/manage.html`, `poster.js`)**
   - **Owner Command Center (`/manage/:slug?token=...`)**: protected by a per-site `ownerToken` generated on publish. Owners can flip **Open / Closed Today** overrides, post 1-tap announcement banners (e.g. festive offers), and view **Website Views**, **WhatsApp Taps**, **QR Poster Scans**, and **Tap Conversion %**.
   - **Printable Counter Poster (`/s/:slug/poster`)**: A5/A4 print-ready QR standee linking to `/s/:slug?src=qr` so counter scans are attributed separately.
   - **Auto-seeded Live Demos**: `/s/demo-chai-house`, `/s/demo-glow-salon`, and `/s/demo-care-clinic` auto-seed on startup across both local JSON and PostgreSQL storage.

## Update by message
On the manage page the owner types a change, sees a preview, then taps Apply. Every change is versioned (last 20) and can be rolled back. Handles: closed every/this weekday, open/closed today, specials and offers, item prices, WhatsApp number. Anything unclear gets a question, not a guess.

**Decisions:** rule-based parsing (no model call), so it works offline and cannot make up values. Sample catalog prices are removed at publish unless the owner saved the products.

**Not yet built from the build spec:** React/TypeScript/MongoDB rewrite, fact provenance and conflict screens, full quality gate, eval harness, trace console.

## Stack & Why
- **Backend**: Native Node.js `http` server + `pg` (minimal dependencies, fast cold starts on Render, explicit rate limiting, ETag + gzip compression, prototype-safe lookups).
- **Storage**: PostgreSQL (`DATABASE_URL`) in production via Render Blueprint (`render.yaml`), falling back cleanly to atomic temp-file-rename JSON (`data/db.json`) locally.
- **Frontend**: Zero-build vanilla HTML/CSS/JS with Desktop/Mobile live device preview, Web Speech API voice input, and client-side canvas image compression.

## Known Limitations
- **Image storage**: Owner-uploaded hero/product photos are compressed client-side and stored inline as base64 data URLs in the site profile; production scale should offload uploads to S3 or Cloudinary.
- **Auth**: Owner access uses a high-entropy magic token (`ownerToken`) persisted in URL/localStorage rather than SMS/WhatsApp OTP login.
- **Translation scope**: The English/Hindi toggle translates core navigation, section headings, and contact labels; owner-entered menu item names remain in the language entered.

## Deploy (Render)
1. Push to GitHub and deploy via `render.yaml` Blueprint (provisions managed PostgreSQL + Node 22 web service).
2. Optional: set `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY` in Render environment variables.
3. Verify `/healthz` returns `{"ok":true,...}`.
