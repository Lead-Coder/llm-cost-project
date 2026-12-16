import { z } from "zod";
import { MODELS } from "./models.js";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];
const lineSchema = z.object({
  name: z.string().min(1).max(80), modelId: z.enum(modelIds), requests: z.number().min(0).max(1e9),
  inputTokens: z.number().min(0).max(2e6), outputTokens: z.number().min(0).max(2e6),
  task: z.enum(["chat", "classification", "summarization", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good", "cheapest"]), repeatedPrefix: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1), easyShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).max(10)
});
export const intakeSchema = z.object({ workloads: z.array(lineSchema).min(1).max(12) });
export type Intake = z.infer<typeof intakeSchema>;

export function validateIntake(value: unknown): Intake | null {
  const result = intakeSchema.safeParse(value);
  return result.success ? result.data : null;
}

export const INTAKE_PROMPT = `Extract one or more recurring LLM workloads from the user's description. Return only JSON matching {"workloads":[{"name":string,"modelId":string,"requests":number,"inputTokens":number,"outputTokens":number,"task":"chat"|"classification"|"summarization"|"code"|"rag"|"agentic","quality":"frontier"|"good"|"cheapest","repeatedPrefix":number,"batchShare":number,"easyShare":number,"inferred":string[]}]}.
Use only model IDs from this list: ${MODELS.map((m) => `${m.id} (${m.name})`).join(", ")}.
Mark every guessed numeric or categorical value in inferred by its field name. Use conservative estimates for unknown tokens, preserve explicit volumes, choose a reasonable current model when the user describes one vaguely, and never infer personal contact details. If a value is unknown use a neutral default and mark it inferred. repeatedPrefix, batchShare, and easyShare are fractions from 0 to 1. This is data extraction, not cost calculation or model advice.`;
