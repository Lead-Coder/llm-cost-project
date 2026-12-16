export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";
export type Tier = "frontier" | "mid" | "small";
export type Task = "chat" | "classification" | "summarization" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good" | "cheapest";

export interface Model {
  id: string; name: string; provider: Provider; tier: Tier; input: number; output: number;
  cacheRead?: number; batch?: number; quality: Partial<Record<Task, number>>; source: string;
}
export interface Workload {
  id: string; name: string; modelId: string; requests: number; inputTokens: number; outputTokens: number;
  task: Task; quality: Quality; repeatedPrefix: number; batchShare: number; easyShare: number;
}
export interface Lever { downgrade: number; caching: number; batch: number; routing: number; capacity: number; }
export interface LineResult {
  workload: Workload; currentCost: number; optimizedCost: number; recommended: Model; alternatives: Model[];
  levers: Lever; explanation: string;
}
export interface Estimate { lines: LineResult[]; currentTotal: number; optimizedTotal: number; savings: number; annualSavings: number; levers: Lever; }

const openAI = "https://developers.openai.com/api/docs/pricing";
const anthropic = "https://platform.claude.com/docs/en/about-claude/pricing";
const google = "https://ai.google.dev/gemini-api/docs/pricing";
const mistral = "https://docs.mistral.ai/inference/pricing";
const deepseek = "https://api-docs.deepseek.com/quick_start/pricing/";
const groq = "https://console.groq.com/docs/models";
const qa: Partial<Record<Task, number>> = { chat: 3, classification: 2, summarization: 2, code: 3, rag: 2, agentic: 3 };
const qm: Partial<Record<Task, number>> = { chat: 2, classification: 1, summarization: 2, code: 2, rag: 2, agentic: 2 };
const qs: Partial<Record<Task, number>> = { chat: 1, classification: 1, summarization: 1, code: 1, rag: 1, agentic: 1 };

// Prices are USD per million tokens. Provider source pages are maintained in PRICING_SOURCES.md.
export const MODELS: Model[] = [
  { id: "gpt-5.4", name: "GPT-5.4", provider: "OpenAI", tier: "frontier", input: 2.5, output: 15, cacheRead: .25, batch: .5, quality: qa, source: openAI },
  { id: "gpt-5.4-mini", name: "GPT-5.4 mini", provider: "OpenAI", tier: "mid", input: .75, output: 4.5, cacheRead: .075, batch: .15, quality: qm, source: openAI },
  { id: "gpt-5.4-nano", name: "GPT-5.4 nano", provider: "OpenAI", tier: "small", input: .2, output: 1.25, cacheRead: .02, batch: .04, quality: qs, source: openAI },
  { id: "claude-opus-4.8", name: "Claude Opus 4.8", provider: "Anthropic", tier: "frontier", input: 5, output: 25, cacheRead: .5, batch: .5, quality: qa, source: anthropic },
  { id: "claude-sonnet-4.6", name: "Claude Sonnet 4.6", provider: "Anthropic", tier: "mid", input: 3, output: 15, cacheRead: .3, batch: .5, quality: qm, source: anthropic },
  { id: "claude-haiku-4.5", name: "Claude Haiku 4.5", provider: "Anthropic", tier: "small", input: 1, output: 5, cacheRead: .1, batch: .5, quality: qs, source: anthropic },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "Google", tier: "frontier", input: 4, output: 20, cacheRead: .2, batch: .5, quality: qa, source: google },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "Google", tier: "mid", input: 3, output: 15, cacheRead: .15, batch: .5, quality: qm, source: google },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "Google", tier: "small", input: 1.5, output: 7.5, cacheRead: .075, batch: .5, quality: qs, source: google },
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "Mistral", tier: "frontier", input: .7, output: 2.1, cacheRead: .07, quality: qa, source: mistral },
  { id: "mistral-small-4", name: "Mistral Small 4", provider: "Mistral", tier: "mid", input: .15, output: .6, quality: qm, source: mistral },
  { id: "ministral-3-3b", name: "Ministral 3 (3B)", provider: "Mistral", tier: "small", input: .1, output: .1, quality: qs, source: mistral },
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "DeepSeek", tier: "frontier", input: .66, output: 1.98, cacheRead: .022, quality: qa, source: deepseek },
  { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", provider: "DeepSeek", tier: "mid", input: .15, output: .6, cacheRead: .003, quality: qm, source: deepseek },
  { id: "gpt-oss-120b", name: "GPT OSS 120B", provider: "Groq", tier: "frontier", input: .15, output: .6, quality: qa, source: groq },
  { id: "gpt-oss-20b", name: "GPT OSS 20B", provider: "Groq", tier: "small", input: .075, output: .3, quality: qs, source: groq }
];

export const TASKS: { value: Task; label: string }[] = [
  { value: "chat", label: "Chat assistant" }, { value: "classification", label: "Classification / extraction" },
  { value: "summarization", label: "Summarisation" }, { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" }, { value: "agentic", label: "Agentic / multi-step" }
];
