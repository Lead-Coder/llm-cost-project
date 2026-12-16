# Cost Compass

Cost Compass is a free LLM spend checkup for engineering leads and founders who want to understand their API bill. It estimates current token costs, compares task-fit model prices, and shows potential savings from caching, batch traffic, routing, and Meterline committed capacity.

## Screenshots and demo

Screenshots and a walkthrough recording are **pending capture from a running deployment**. Add at least three real screenshots and the hosted demo video link here before submission. No screenshots or video have been fabricated.

## Quick start

Requirements: Node.js 22+, npm, and PostgreSQL 14+ for reports, leads, email delivery, and safe shared AI budget accounting. Manual estimation works without PostgreSQL or API keys.

```sh
npm install
npm --prefix backend install
npm --prefix frontend install
cp .env.example .env
# create a PostgreSQL database and run backend/schema.sql
npm run dev
```

Open <http://localhost:5173>. The API listens on port 8787. Copy `.env.example` to `.env` and set `DATABASE_URL` to enable report storage and lead capture. To enable plain-English intake, also set `OPENAI_API_KEY`. To send reports by email, configure `RESEND_API_KEY` and a verified `REPORT_FROM_EMAIL`. Set `PUBLIC_APP_URL`, `PUBLIC_API_URL`, and the frontend build variable `VITE_API_URL` to the deployed origins. The LLM key is only read by the server.

### Build, lint, typecheck, tests

```sh
npm run build
npm run lint
npm run typecheck
npm test
```

### Deployment

Deploy `frontend` as a static Vite site and `backend` as a Node service, with a managed PostgreSQL database. Configure the environment variables above, run `backend/schema.sql`, then set the allowed frontend origin and API URL. A live deployment URL has **not yet been created**; this requires the project owner's hosting and database accounts. CI is configured in `.github/workflows/ci.yml`; GitHub checks cannot be green until the repo is pushed and Actions runs.

## Decisions

1. **React + TypeScript + Vite.** It provides a responsive client calculator and a small static frontend; API keys and external service calls remain in a separate Express API.
2. **PostgreSQL, not browser storage, for reports and leads.** Workload drafts stay in local storage for fast return visits, while public reports and contacts need durable server storage and private/public separation.
3. **Deterministic math, no LLM recommendations.** An LLM only drafts structured intake. Code validates and rechecks every field; a user can always use the manual path.
4. **Disjoint traffic segments for pricing levers.** Caching applies only to repeated-prefix tokens in non-batch traffic; routing defaults to an editable 35% easy-request share outside batch and repeated-prefix segments. Committed capacity is applied last as an explicit 20% assumption.
5. **Conservative public sharing.** A share ID stores only workloads and the estimate; contacts live in a separate table. The share preview does not expose the intake text or contact fields.

## Current limits

This is an in-progress assignment implementation. The official public price lists are documented, but current catalog depth differs by provider: public documentation at check time did not expose three distinct generally priced text model sizes for every provider. Models with non-public prices are not assigned invented rates. Task quality mappings are heuristics and need workload-specific benchmark runs. Customer interviews, screenshots, demo, hosting, public GitHub history across five days, and Lighthouse evidence remain pending real-world work.
