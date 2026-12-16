# Model tiers by task type

These are transparent screening heuristics based on provider descriptions, public model cards, and benchmark coverage. Tier membership is not a guarantee that two models are equivalent. The estimator ranks all models assigned to an acceptable tier by token price, then tells the user to run their own evaluation. It does not claim statistical parity.

| Task type | Frontier candidates | Mid-tier candidates | Smallest candidates | Evidence and judgment |
|---|---|---|---|---|
| Chat | GPT-5.4, Claude Opus 4.8, Gemini 4 Carbon, Mistral Large 4, DeepSeek V4 Pro, GPT OSS 120B | GPT-5.4 mini, Claude Sonnet 4.6, Gemini 4 Neon, Mistral Small 4, DeepSeek Flash | GPT-5.4 nano, Claude Haiku 4.5, Gemini 4 Hydrogen, Ministral 3 (3B), GPT OSS 20B | Provider model docs describe intended capability; Groq's Llama 3.3 70B page reports MMLU/HumanEval/MATH/MGSM results, but it lacks a generally published price in the catalog used. Tier-to-task mapping is our judgment. |
| Classification / extraction | Same frontier group | Same mid-tier group | Same small group | Small models are plausible candidates for constrained extraction, but exact schema accuracy is workload-specific. Evaluate exact match and invalid-output rates. |
| Summarisation | Same frontier group | Same mid-tier group | Same small group | Public general benchmark scores do not establish summary faithfulness. Evaluate coverage, omissions, and groundedness on representative inputs. |
| Code generation | GPT-5.4, Claude Opus 4.8, Gemini 4 Carbon, Mistral Large 4, DeepSeek V4 Pro | GPT-5.4 mini, Claude Sonnet 4.6, Gemini 4 Neon, Mistral Small 4 | GPT-5.4 nano, Claude Haiku 4.5, Gemini 4 Hydrogen, Ministral 3 (3B) | OpenAI and provider model documentation describes coding use; Groq's model page publishes HumanEval for Llama 3.3 70B. Benchmark suites and harnesses differ, and the model must be tested on the team's repo tasks. |
| RAG / Q&A | Frontier group | Mid-tier group | Small group | Retrieval quality, prompt length, and citation requirements may dominate; no placement substitutes for grounded-answer testing. |
| Agentic / multi-step | Frontier group | Mid-tier group | Small group | Tool-use and long-horizon performance are especially sensitive to harness and retries; cheapest tier is a pilot candidate only. |

## Source links

- [OpenAI models and pricing](https://developers.openai.com/api/docs/pricing) and [GPT-5.4 mini / nano announcement](https://openai.com/index/introducing-gpt-5-4-mini-and-nano/)
- [Anthropic model pricing and capabilities](https://platform.claude.com/docs/en/about-claude/pricing)
- [Gemini model chooser and pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Mistral model catalog and API pricing](https://docs.mistral.ai/inference/pricing)
- [DeepSeek model details, current API prices, and benchmark change log](https://api-docs.deepseek.com/quick_start/pricing/), [DeepSeek updates](https://api-docs.deepseek.com/updates/)
- [Groq hosted model details and published benchmarks](https://console.groq.com/docs/models)

## Important catalog limitation

At the 2026-12-16 source check, DeepSeek's published general API table listed V4 Pro and V4.1 Flash, while Groq's public priced model table included GPT OSS 120B and 20B plus other models priced by sales contact. We represent distinct SKUs with public numeric rates and leave the requested three-model depth for these providers as incomplete rather than creating fictional model names or prices.
