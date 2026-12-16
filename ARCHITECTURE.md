# Architecture

```mermaid
flowchart LR
  U[Visitor] --> W[React + TypeScript UI]
  W --> L[Local draft in browser storage]
  W -->|reviewed workload JSON| E[Deterministic cost engine]
  W -->|plain English| A[Express API]
  A -->|bounded JSON request| O[OpenAI intake]
  O -->|untrusted JSON| Z[Zod schema validation]
  Z --> W
  A --> P[(PostgreSQL)]
  P --> R[Anonymous report]
  P --> C[Lead contact, separate table]
  A --> M[Resend transactional email]
  A --> OG[Dynamic social preview SVG + metadata]
```

## Data flow

The user enters workloads manually or sends a maximum 3,000-character description to the API. The AI prompt asks only for structured extraction and marks inferred fields. The API checks IP rate limits and reserves a conservative $0.01 against the UTC daily budget before making an eight-second, 900-token-bounded request. The output is parsed as JSON and validated with Zod; a failed request or invalid response returns a manual fallback message. The UI presents the draft for review. Both browser and server calculate cost with deterministic TypeScript; the server recomputes before persisting.

Routing defaults to 35% of requests as eligible for a small-model route. This is an editable scenario assumption, not an observed traffic share. The estimate compares the smallest listed model's token price for that task's input/output mix; the user should measure the easy-request share and test quality with their own evaluation set. Routed requests are kept outside the batch and repeated-prefix segments in the savings math.

Saving a report creates a random public ID and stores workload lines plus the estimate. Leads are stored in a separate table keyed to the report. Public endpoints only select report columns, so email, company, role, and spend band are absent from public JSON. A dedicated route renders Open Graph and X card metadata and links to a generated SVG preview.

## Stack

React 19, TypeScript, Vite, Express, PostgreSQL, Zod, and Resend. React suits a fast interactive form and report without an account system. Vite keeps the public UI static and deployable on common hosts. Express isolates secrets and supports transactional DB operations. PostgreSQL is chosen over browser storage for durable share links, lead data, rate limits, and daily budget reservations.

## Cost and latency bounds

Manual math makes no model calls. Intake is capped to 3,000 characters, 900 generated tokens, an eight-second timeout, five requests per IP per minute, and a PostgreSQL-serialized maximum of $5 reserved per UTC day. Reservations use $0.01 per request, above the expected cost of the bounded input/output under the configured model; failed calls consume the reservation to remain conservative. If PostgreSQL or the API key is missing, AI intake is disabled and manual estimation remains available. A proxy should provide trusted client IPs; `trust proxy` must be configured to the hosting provider's exact proxy count before production.

## Scaling to 10,000 reports/day

Move database access to a pooled connection proxy, partition/expire rate-limit records, add indexes and retention policies, and place report reads behind a CDN with immutable IDs. Generate preview images at save time or cache SVG responses. Add queue-based email delivery with retries and idempotency. Store operational metrics without raw workload text, run load tests, and use database-backed budget/rate limiting across all instances. The current simple service has not been load tested at that scale.
