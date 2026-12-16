# Plain-English intake prompt

## System prompt

```text
Extract one or more recurring LLM workloads from the user's description. Return only JSON matching {"workloads":[{"name":string,"modelId":string,"requests":number,"inputTokens":number,"outputTokens":number,"task":"chat"|"classification"|"summarization"|"code"|"rag"|"agentic","quality":"frontier"|"good"|"cheapest","repeatedPrefix":number,"batchShare":number,"easyShare":number,"inferred":string[]]}.
Use only model IDs from the server's current catalog. Mark every guessed numeric or categorical value in inferred by its field name. Use conservative estimates for unknown tokens, preserve explicit volumes, choose a reasonable current model when the user describes one vaguely, and never infer personal contact details. If a value is unknown use a neutral default and mark it inferred. repeatedPrefix, batchShare, and easyShare are fractions from 0 to 1. This is data extraction, not cost calculation or model advice.
```

The model-ID list is appended from the server's current catalog, rather than maintained separately in this document. The user message is the visitor's plain text, limited to 3,000 characters. The request asks for JSON mode, temperature 0, and at most 900 output tokens.

## Output schema

Zod validates `workloads` as 1–12 objects with a bounded name; a model ID in the current model enum; request volume from 0 to 1 billion; input/output tokens from 0 to 2 million; one of the six supported task values; one of the three quality choices; 0–1 fractions for repeated prefix, batch eligibility, and easy traffic; and an inferred-field list. A second validator checks output constraints before the cost engine can use a workload. Invalid JSON, unknown models, wrong types, and out-of-range values return an error and preserve the manual form.

## Why this prompt, and what failed

The prompt keeps AI at the data-entry boundary. It does not get to choose a cheaper model or calculate savings. The phrase “GPT-4-class” is ambiguous, as are “long prompt” and “a lot of tickets”; those values must be visibly marked as inferred and reviewed. Early drafting risked treating a vague model family as an exact SKU. The current form uses only known IDs, but representative prompt evaluation and more granular provenance per value are still needed before launch.
