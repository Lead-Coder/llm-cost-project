# Pricing sources

Checked 2026-12-16. USD per 1 million text tokens, standard global API rates unless noted. Prices can change; users should verify provider pages before committing spend. Batch columns in the engine are a multiplier of standard token cost (0.5 = 50% of standard); missing batch/cache values mean the engine does not apply that lever.

## OpenAI — GPT-5.4

GPT-5.4: input $2.50 / output $15.00; cached input $0.25; Batch multiplier 0.5 — [official API pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16.

## OpenAI — GPT-5.4 mini

Input $0.75 / output $4.50; cached input $0.075; Batch multiplier 0.5 — [official API pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16.

## OpenAI — GPT-5.4 nano

Input $0.20 / output $1.25; cached input $0.02; Batch multiplier 0.5 — [official API pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-16. The documentation may mark this SKU as deprecated; do not use it for a new production integration without rechecking availability.

## Anthropic — Claude Opus 4.8

Input $5.00 / output $25.00; cache read $0.50; batch multiplier 0.5 — [official model pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16. Cache write cost is excluded from the estimate because write cadence and TTL are unknown; this makes the estimated caching benefit optimistic.

## Anthropic — Claude Sonnet 4.6

Input $3.00 / output $15.00; cache read $0.30; batch multiplier 0.5 — [official model pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16. Cache writes are excluded for the same reason.

## Anthropic — Claude Haiku 4.5

Input $1.00 / output $5.00; cache read $0.10; batch multiplier 0.5 — [official model pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-16. Cache writes are excluded for the same reason.

## Google — Gemini 4 Carbon, Neon, Hydrogen

Carbon input $4.00 / output $20.00 / implicit cached input $0.20; Neon $3.00 / $15.00 / $0.15; Hydrogen $1.50 / $7.50 / $0.075. Batch multiplier 0.5 for all three — [official Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-16. Cached token billing and explicit-cache storage/write costs vary by model and route; storage is excluded, so savings can be optimistic.

## Mistral — Mistral Large 4, Small 4, Ministral 3 (3B)

Large 4 input $0.70 / output $2.10 / cached input $0.07; Small 4 $0.15 / $0.60; Ministral 3 (3B) $0.10 / $0.10. No batch factor is applied — [official Mistral API pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-16.

## DeepSeek — DeepSeek V4 Pro and DeepSeek V4.1 Flash

The engine uses documented off-peak rates: V4 Pro input $0.66 / output $1.98 / cache hit $0.022; V4.1 Flash input $0.15 / output $0.60 / cache hit $0.003. Peak-hour rates are higher (Pro $1.32 / $3.96; Flash $0.30 / $1.20), so the app's estimates understate spend for peak-heavy workloads. No batch factor — [official DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-16.

## Groq — OpenAI GPT OSS 120B and GPT OSS 20B

120B input $0.15 / output $0.60; 20B input $0.075 / output $0.30. No cache or batch lever is applied — [official Groq model catalog and prices](https://console.groq.com/docs/models) — checked 2026-12-16. The public table showed these two generally priced text models; other listed models had contact-sales pricing. We do not fabricate a third rate.

## Important limits

The catalog deliberately reports current public rates only. The assignment requests three model sizes per provider; current documentation checked for this implementation did not show three distinct, generally priced text APIs for both DeepSeek and Groq. Catalog completeness is therefore still short of that requirement. There is no regional uplift, volume discount, long-context surcharge, tool fee, taxes, cache write/storage fee, or customer contract rate in the calculation. The fixed 20% Meterline capacity saving is a scenario supplied by the assignment, not a provider list price or an offer from a real company.
