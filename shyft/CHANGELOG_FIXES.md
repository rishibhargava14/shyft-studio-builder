# Shyft Studio Builder – repair notes

## Included in this update
- Added PostgreSQL-backed persistent storage when `DATABASE_URL` is configured.
- Kept the atomic JSON file as a local-development fallback only.
- Updated the Render Blueprint to provision PostgreSQL and connect it to the web service.
- Added public-site view and WhatsApp-click event counting, stored with each published site.
- Added a Hindi/English toggle for key generated-site navigation and contact labels.
- Added a regression test for analytics event counting.

## Not included yet (requires provider credentials and a security design)
- Owner email/WhatsApp OTP authentication and protected owner dashboard.
- Cloud image storage (Cloudinary/S3). Existing photos remain inline in profile data and should be migrated before large-scale use.
- Full Hindi translation of owner-entered business copy and all generated content. The current toggle translates the core interface labels only.

## Deployment
1. Commit and push the updated `shyft/` folder.
2. In Render, create/update the service from `render.yaml` (Blueprint).
3. Confirm the PostgreSQL database is provisioned and `DATABASE_URL` is present in the web service environment.
4. Deploy, then open `/healthz`; it should return `ok: true` and log `storage: postgres` in Render logs.
5. Keep the database attached. Do not rely on Render's ephemeral filesystem for published data.

The Render Blueprint uses a paid PostgreSQL plan. A free web service alone does not provide durable file storage.
