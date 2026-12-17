# Shyft Launch API (stages 1-4)
`npm ci && npm run dev` runs offline on port 4000. `npm test` type-checks and tests.
Sample inputs: maps URL `https://maps.example/<key>`, photo `{ "sample": "<key>" }`, where key is cafe, salon, coaching or sparse-adversarial.
Not yet: MongoDB (data is in memory), real image upload, real model provider, sample photos, publishing, prompt comparison, optional model judge.
`npm run demo` writes sample pages to `out/`. Preview: `GET /api/business/:id/preview`.
`npm run eval` writes [the results](../../docs/EVAL_RESULTS.md).
