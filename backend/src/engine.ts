import { MODELS, type Estimate, type Lever, type Model, type Quality, type Workload } from "./models.js";

const zero = (): Lever => ({ downgrade: 0, caching: 0, batch: 0, routing: 0, capacity: 0 });
const cost = (w: Workload, m: Model): number => w.requests * (w.inputTokens * m.input + w.outputTokens * m.output) / 1_000_000;
const meets = (model: Model, w: Workload): boolean => (model.quality[w.task] ?? 0) >= ({ frontier: 3, good: 2, cheapest: 1 } satisfies Record<Quality, number>)[w.quality];

export function calculate(workloads: Workload[], catalog: Model[] = MODELS): Estimate {
  const lines = workloads.map((w) => {
    const current = catalog.find((m) => m.id === w.modelId);
    if (!current) throw new Error(`Unknown model: ${w.modelId}`);
    const eligible = catalog.filter((m) => meets(m, w)).sort((a, b) => cost(w, a) - cost(w, b));
    const recommended = eligible[0] ?? current;
    const alternatives = [current, ...eligible.filter((m) => m.id !== current.id)].slice(0, 3);
    const baseline = cost(w, current);
    let running = cost(w, recommended);
    const levers = zero();
    levers.downgrade = Math.max(0, baseline - running);
    // Cache is only applied after model selection; this avoids counting cache savings on a discarded model.
    if (recommended.cacheRead !== undefined && w.repeatedPrefix > 0) {
      // Cached traffic is allocated only to non-batch requests, keeping the two levers disjoint.
      const cachedInput = w.requests * (1 - w.batchShare) * w.inputTokens * w.repeatedPrefix / 1_000_000;
      const cacheSaving = cachedInput * Math.max(0, recommended.input - recommended.cacheRead);
      levers.caching = Math.min(running, cacheSaving); running -= levers.caching;
    }
    if (recommended.batch !== undefined && w.batchShare > 0) {
      const eligibleVolume = w.requests * w.batchShare;
      const standard = eligibleVolume * (w.inputTokens * recommended.input + w.outputTokens * recommended.output) / 1_000_000;
      const batch = standard * recommended.batch;
      levers.batch = Math.min(running, Math.max(0, standard - batch)); running -= levers.batch;
    }
    if (w.quality !== "frontier" && w.easyShare > 0) {
      const small = catalog.filter((m) => m.tier === "small").sort((a, b) => cost(w, a) - cost(w, b))[0];
      if (small && small.id !== recommended.id) {
      // Route only the remaining easy traffic that was neither batched nor cached.
      const volume = w.requests * w.easyShare * (1 - w.batchShare) * (1 - w.repeatedPrefix);
        const saving = volume * ((w.inputTokens * recommended.input + w.outputTokens * recommended.output) - (w.inputTokens * small.input + w.outputTokens * small.output)) / 1_000_000;
        levers.routing = Math.min(running, Math.max(0, saving)); running -= levers.routing;
      }
    }
    const preCapacity = running;
    levers.capacity = preCapacity * .2; running -= levers.capacity;
    return {
      workload: w, currentCost: baseline, optimizedCost: Math.max(0, running), recommended, alternatives,
      levers,
      explanation: `${recommended.id === current.id ? "This model meets the selected quality bar at the lowest eligible estimate." : `For ${w.task.replace("_", " ")}, this lower-cost model meets the selected quality tier in the cited public benchmark mapping.`}${levers.routing > 0 ? ` The routing scenario sends ${Math.round(w.easyShare * 100)}% of easy eligible requests to ${catalog.filter((m) => m.tier === "small").sort((a, b) => cost(w, a) - cost(w, b))[0].name}; validate this quality trade-off with your own eval set.` : " Validate model changes against your own eval set before switching."}`
    };
  });
  const currentTotal = lines.reduce((s, l) => s + l.currentCost, 0);
  const optimizedTotal = lines.reduce((s, l) => s + l.optimizedCost, 0);
  const levers = lines.reduce((sum, line) => {
    for (const k of Object.keys(sum) as (keyof Lever)[]) sum[k] += line.levers[k];
    return sum;
  }, zero());
  return { lines, currentTotal, optimizedTotal, savings: currentTotal - optimizedTotal, annualSavings: (currentTotal - optimizedTotal) * 12, levers };
}

export function validateWorkloads(input: unknown): input is Workload[] {
  if (!Array.isArray(input) || input.length < 1 || input.length > 12) return false;
  return input.every((v) => {
    if (!v || typeof v !== "object") return false;
    const w = v as Partial<Workload>;
    return typeof w.id === "string" && typeof w.name === "string" && w.name.length <= 80 &&
      MODELS.some((m) => m.id === w.modelId) && Number.isFinite(w.requests) && w.requests! >= 0 && w.requests! <= 1e9 &&
      Number.isFinite(w.inputTokens) && w.inputTokens! >= 0 && w.inputTokens! <= 2e6 &&
      Number.isFinite(w.outputTokens) && w.outputTokens! >= 0 && w.outputTokens! <= 2e6 &&
      ["chat", "classification", "summarization", "code", "rag", "agentic"].includes(w.task ?? "") &&
      ["frontier", "good", "cheapest"].includes(w.quality ?? "") &&
      Number.isFinite(w.repeatedPrefix) && w.repeatedPrefix! >= 0 && w.repeatedPrefix! <= 1 &&
      Number.isFinite(w.batchShare) && w.batchShare! >= 0 && w.batchShare! <= 1 &&
      Number.isFinite(w.easyShare) && w.easyShare! >= 0 && w.easyShare! <= 1;
  });
}
