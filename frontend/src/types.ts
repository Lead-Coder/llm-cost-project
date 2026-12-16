export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";
export type Task = "chat" | "classification" | "summarization" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good" | "cheapest";
export interface Model { id: string; name: string; provider: Provider; tier: "frontier" | "mid" | "small"; input: number; output: number; cacheRead?: number; batch?: number; source: string; }
export interface Workload { id: string; name: string; modelId: string; requests: number; inputTokens: number; outputTokens: number; task: Task; quality: Quality; repeatedPrefix: number; batchShare: number; easyShare: number; inferred?: string[]; }
export interface Lever { downgrade: number; caching: number; batch: number; routing: number; capacity: number; }
export interface LineResult { workload: Workload; currentCost: number; optimizedCost: number; recommended: Model; alternatives: Model[]; levers: Lever; explanation: string; }
export interface Estimate { lines: LineResult[]; currentTotal: number; optimizedTotal: number; savings: number; annualSavings: number; levers: Lever; }
export const MODEL_SEED: Model[] = [
  { id: "gpt-5.4", name: "GPT-5.4", provider: "OpenAI", tier: "frontier", input: 2.5, output: 15, cacheRead: .25, batch: .5, source: "OpenAI" },
  { id: "gpt-5.4-mini", name: "GPT-5.4 mini", provider: "OpenAI", tier: "mid", input: .75, output: 4.5, cacheRead: .075, batch: .5, source: "OpenAI" },
  { id: "gpt-5.4-nano", name: "GPT-5.4 nano", provider: "OpenAI", tier: "small", input: .2, output: 1.25, cacheRead: .02, batch: .5, source: "OpenAI" },
  { id: "claude-opus-4.8", name: "Claude Opus 4.8", provider: "Anthropic", tier: "frontier", input: 5, output: 25, cacheRead: .5, batch: .5, source: "Anthropic" },
  { id: "claude-sonnet-4.6", name: "Claude Sonnet 4.6", provider: "Anthropic", tier: "mid", input: 3, output: 15, cacheRead: .3, batch: .5, source: "Anthropic" },
  { id: "claude-haiku-4.5", name: "Claude Haiku 4.5", provider: "Anthropic", tier: "small", input: 1, output: 5, cacheRead: .1, batch: .5, source: "Anthropic" },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "Google", tier: "frontier", input: 4, output: 20, cacheRead: .2, batch: .5, source: "Google" },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "Google", tier: "mid", input: 3, output: 15, cacheRead: .15, batch: .5, source: "Google" },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "Google", tier: "small", input: 1.5, output: 7.5, cacheRead: .075, batch: .5, source: "Google" },
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "Mistral", tier: "frontier", input: .7, output: 2.1, cacheRead: .07, source: "Mistral" },
  { id: "mistral-small-4", name: "Mistral Small 4", provider: "Mistral", tier: "mid", input: .15, output: .6, source: "Mistral" },
  { id: "ministral-3-3b", name: "Ministral 3 (3B)", provider: "Mistral", tier: "small", input: .1, output: .1, source: "Mistral" },
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "DeepSeek", tier: "frontier", input: .66, output: 1.98, cacheRead: .022, source: "DeepSeek" },
  { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "DeepSeek", tier: "mid", input: .15, output: .6, cacheRead: .003, source: "DeepSeek" },
  { id: "gpt-oss-120b", name: "GPT OSS 120B", provider: "Groq", tier: "frontier", input: .15, output: .6, source: "Groq" },
  { id: "gpt-oss-20b", name: "GPT OSS 20B", provider: "Groq", tier: "small", input: .075, output: .3, source: "Groq" }
];
export const DEFAULT_WORKLOAD = (): Workload => ({ id: crypto.randomUUID(), name: "Support assistant", modelId: "gpt-5.4", requests: 40_000, inputTokens: 2400, outputTokens: 350, task: "chat", quality: "good", repeatedPrefix: .35, batchShare: .1, easyShare: .35 });
