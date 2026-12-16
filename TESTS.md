# Automated tests

Run everything from the repository root with `npm test`.

| File | Tests | Coverage |
|---|---:|---|
| `backend/src/engine.test.ts` | 8 | Per-token monthly arithmetic; least-cost quality-compliant selection; frontier threshold; cache savings; batch savings; routing savings; non-overlapping lever allocation; zero-volume floor. |
| `backend/src/intake.test.ts` | 3 | Accepts a valid typed draft; rejects unknown models and invalid task values; rejects out-of-range values and empty workload lists. |
| `frontend/src/estimate.test.ts` | 3 | Browser estimate shape and non-negative totals; cache/batch/routing overlap guard; client-side input bounds. |

Total: 14 automated tests, including eight deterministic engine cases, an explicit double-count prevention case, and three LLM output/schema validation cases. The backend and browser calculators are tested separately because they currently have parallel implementations; keeping them in sync is a known maintenance risk.

Other checks:

- `npm run lint`
- `npm run typecheck`
- `npm run build`

All four commands passed locally on 2026-12-16 after the initial failures were corrected. CI has been configured but has not run on GitHub because this folder has no remote repository yet.

Not yet tested end to end: PostgreSQL report/lead storage, Resend delivery, OpenAI intake against the live API, rate-limit and $5/day concurrency under multiple service replicas, social preview rendering on external crawlers, keyboard/screen-reader use, Lighthouse mobile, or a real deployment. Those require configured external services and/or a deployed URL.
