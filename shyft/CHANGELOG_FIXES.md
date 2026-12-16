# Shyft Studio Builder – Enhanced AI Engineering Release

## Summary of Enhancements
- **Fixed Builder UI CSS Override**: Removed the flattening override in `public/index.html` and upgraded the builder into a glassmorphic studio with Desktop/Mobile live device framing, Readiness dimension pills, Voice input (`🎤`), 1-click sample loader, and confetti publish celebration.
- **Added "AI Brain" Live Inspector**: Toggleable engineering trace drawer showing the gap-driven planner's selected slot, information-gain rationale, missing slot queue, Design DNA pairing, and copy synthesizer source/latency.
- **Upgraded Adaptive Planner & Multi-Provider Copy Pipeline (`engine.js`, `catalog.js`)**:
  - Added conditional `fulfillment` slot adapting to industry mode (`food`/`retail` vs `booking`/`service`).
  - Added >=70% Site Readiness early-publish path and auto-seeded priced starter catalogs for all 21 industries.
  - Added multi-provider LLM copy synthesis (`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`) with tone modes (`warm`, `crisp`, `festive`), safe JSON extraction, schema validation, and fast `previewOnly` deterministic synthesis during step-by-step previews.
- **Elevated Rendered Sites (`render.js`, `dna.js`, `live.js`, `poster.js`)**:
  - Added 4th template (`Spotlight`), bespoke SVG hero artwork fallback, sticky glass header, scroll-reveal animations, Google Maps directions link, floating WhatsApp FAB, and industry-aware Order vs Booking cart messaging.
  - Upgraded QR counter standee poster with `?src=qr` attribution tracking.
- **Day-to-Day Owner Command Center (`public/manage.html`, `server.js`)**:
  - Added token-protected `/manage/:slug` dashboard for live Open/Closed today overrides, 1-tap announcement banners, and Views / WhatsApp Taps / QR Scans conversion metrics.
  - Added automatic startup seeding of 3 live showcase sites (`demo-chai-house`, `demo-glow-salon`, `demo-care-clinic`).
