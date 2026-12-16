# Assignment requirements checklist

Source: full assignment text supplied by the user on 2026-12-16. Checklist is current as of this work session; “pending” items are not represented as complete.

## Product
- [x] Multi-workload entry for six provider groups, request/token/task/quality/cache/batch/routing fields, local persistence, and editable values.
- [x] Plain-English intake endpoint with structured output, Zod validation, inferred-field markers, user review before calculate, and manual fallback when the service is unavailable.
- [x] Deterministic calculation for baseline, quality-constrained model selection, cache, batch, routing (editable 35% easy-traffic default), and the assignment's 20% committed-capacity scenario; lever order and non-overlap are documented.
- [x] Result totals, annual savings, per-workload alternatives, task explanation, chart, low-savings state, and >$1,000/month Meterline CTA.
- [x] Lead fields (email, optional company, role, spend band), PostgreSQL schema, email integration, IP limits, input limits, and conservative $5/day AI reservation.
- [x] Random public report IDs, report-only public payload, Open Graph/X metadata route, and generated savings SVG.
- [ ] Provider model-depth requirement: current official sources did not expose three distinct generally-priced text models for every provider. DeepSeek and Groq catalog counts are explicitly documented as incomplete; unsupported prices were not invented.

## Engineering and evidence
- [x] Responsive React/TypeScript app and API; lint, typecheck, build, 12 automated tests, and GitHub Actions workflow.
- [ ] Full external-service journey: no PostgreSQL, LLM, Resend, deployment, or GitHub remote credentials were available to verify it.
- [ ] Three real customer conversations, screenshots, demo video, public repo, live deployment, Lighthouse evidence, and green GitHub Actions checks.
- [ ] Six truthful daily entries and commits on five actual dates. Only first-day work occurred; future entries and commits must happen over time.

## Root deliverables
- [x] README.md, ARCHITECTURE.md, BUILD_LOG.md, RETRO.md, TESTS.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md.
- [x] GTM.md, UNIT_ECONOMICS.md, CUSTOMER_CONVERSATIONS.md (honest blank interview templates), LANDING_COPY.md, METRICS.md.
- [x] `.github/workflows/ci.yml`.
