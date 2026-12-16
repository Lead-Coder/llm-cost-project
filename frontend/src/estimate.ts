import type { Estimate, Lever, Model, Quality, Workload } from "./types";
import { MODEL_SEED } from "./types";
const emptyLever = (): Lever => ({ downgrade: 0, caching: 0, batch: 0, routing: 0, capacity: 0 });
const lineCost = (w: Workload, m: Model) => w.requests * (w.inputTokens * m.input + w.outputTokens * m.output) / 1e6;
const qualityScore = (m: Model, q: Quality) => q === "frontier" ? (m.tier === "frontier" ? 3 : 0) : q === "good" ? (m.tier === "small" ? 1 : 2) : 1;
export function calculate(workloads: Workload[], models = MODEL_SEED): Estimate {
  if (workloads.length < 1 || workloads.length > 12) throw new Error("Add between 1 and 12 workload lines.");
  const lines = workloads.map((w) => {
    if (!w.name.trim() || w.name.length > 80 || !Number.isFinite(w.requests) || w.requests < 0 || w.requests > 1e9 ||
      !Number.isFinite(w.inputTokens) || w.inputTokens < 0 || w.inputTokens > 2e6 ||
      !Number.isFinite(w.outputTokens) || w.outputTokens < 0 || w.outputTokens > 2e6 ||
      [w.repeatedPrefix, w.batchShare, w.easyShare].some((n) => !Number.isFinite(n) || n < 0 || n > 1)) {
      throw new Error("Check workload names, volumes, token counts, and percentages before calculating.");
    }
    const current = models.find((m) => m.id === w.modelId);
    if (!current) throw new Error(`Unknown model ${w.modelId}`);
    const threshold = w.quality === "frontier" ? 3 : w.quality === "good" ? 2 : 1;
    const candidates = models.filter((m) => qualityScore(m, w.quality) >= threshold).sort((a, b) => lineCost(w, a) - lineCost(w, b));
    const recommended = candidates[0] ?? current;
    const alternatives = [current, ...candidates.filter((m) => m.id !== current.id)].slice(0, 3);
    const currentCost = lineCost(w, current), baseline = lineCost(w, recommended), levers = emptyLever();
    levers.downgrade = Math.max(0, currentCost - baseline);
    let running = baseline;
    if (recommended.cacheRead !== undefined) {
      levers.caching = Math.min(running, w.requests * (1 - w.batchShare) * w.inputTokens * w.repeatedPrefix * (recommended.input - recommended.cacheRead) / 1e6);
      running -= levers.caching;
    }
    if (recommended.batch !== undefined) {
      const normal = w.requests * w.batchShare * (w.inputTokens * recommended.input + w.outputTokens * recommended.output) / 1e6;
      levers.batch = Math.min(running, normal * (1 - recommended.batch)); running -= levers.batch;
    }
    const small = w.quality === "frontier" ? undefined : models.filter((m) => m.tier === "small").sort((a, b) => lineCost(w, a) - lineCost(w, b))[0];
    if (small && small.id !== recommended.id) {
      const before = w.inputTokens * recommended.input + w.outputTokens * recommended.output;
      const after = w.inputTokens * small.input + w.outputTokens * small.output;
      levers.routing = Math.min(running, Math.max(0, (before - after) * w.requests * w.easyShare * (1 - w.batchShare) * (1 - w.repeatedPrefix) / 1e6));
      running -= levers.routing;
    }
    levers.capacity = running * .2; running -= levers.capacity;
    return { workload: w, currentCost, optimizedCost: Math.max(0, running), recommended, alternatives, levers, explanation: recommended.id === current.id ? "This model is already the lowest-cost option meeting your quality bar." : `${recommended.name} is a lower list-price option at the selected quality tier. Pilot it against your own evaluation set before switching.` };
  });
  const currentTotal = lines.reduce((s, l) => s + l.currentCost, 0), optimizedTotal = lines.reduce((s, l) => s + l.optimizedCost, 0);
  const levers = lines.reduce((sum, line) => { (Object.keys(sum) as (keyof Lever)[]).forEach((k) => sum[k] += line.levers[k]); return sum; }, emptyLever());
  return { lines, currentTotal, optimizedTotal, savings: currentTotal - optimizedTotal, annualSavings: (currentTotal - optimizedTotal) * 12, levers };
}
