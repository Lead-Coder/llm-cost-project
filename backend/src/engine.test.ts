import { describe, expect, it } from "vitest";
import { calculate } from "./engine.js";
import { MODELS, type Model, type Workload } from "./models.js";

const workload = (patch: Partial<Workload> = {}): Workload => ({
  id: "a", name: "test", modelId: "gpt-5.4", requests: 100_000, inputTokens: 2000, outputTokens: 400,
  task: "chat", quality: "good", repeatedPrefix: 0, batchShare: 0, easyShare: 0, ...patch
});
const openAi: Model[] = MODELS.filter((m) => m.provider === "OpenAI");

describe("deterministic cost engine", () => {
  it("calculates token costs per million", () => {
    const result = calculate([workload({ requests: 1000, inputTokens: 1000, outputTokens: 1000, quality: "frontier" })]);
    expect(result.currentTotal).toBeCloseTo(17.5);
  });
  it("selects the least expensive model meeting the quality tier", () => {
    const result = calculate([workload()]);
    expect(result.lines[0].recommended.id).toBe("mistral-small-4");
    expect(result.lines[0].levers.downgrade).toBeGreaterThan(0);
  });
  it("keeps frontier requests within frontier models", () => {
    const result = calculate([workload({ quality: "frontier" })]);
    expect(result.lines[0].recommended.tier).toBe("frontier");
  });
  it("applies caching to repeated prefixes only", () => {
    const noCache = calculate([workload({ repeatedPrefix: 0 })], openAi);
    const withCache = calculate([workload({ repeatedPrefix: .5 })], openAi);
    expect(withCache.lines[0].levers.caching).toBeGreaterThan(noCache.lines[0].levers.caching);
  });
  it("applies batch pricing only to eligible traffic", () => {
    const none = calculate([workload({ batchShare: 0 })], openAi);
    const all = calculate([workload({ batchShare: 1 })], openAi);
    expect(all.lines[0].levers.batch).toBeGreaterThan(none.lines[0].levers.batch);
  });
  it("routes the assumed easy share to a cheaper small model", () => {
    const result = calculate([workload({ easyShare: .5 })]);
    expect(result.lines[0].levers.routing).toBeGreaterThan(0);
    expect(result.lines[0].explanation).toContain("50% of easy eligible requests");
  });
  it("keeps cache and batch traffic disjoint to prevent double counting", () => {
    const mixed = calculate([workload({ repeatedPrefix: 1, batchShare: 1, easyShare: 1 })], openAi).lines[0];
    const batchOnly = calculate([workload({ repeatedPrefix: 0, batchShare: 1, easyShare: 0 })], openAi).lines[0];
    expect(mixed.levers.caching).toBe(0);
    expect(mixed.levers.routing).toBe(0);
    expect(mixed.levers.batch).toBeCloseTo(batchOnly.levers.batch);
  });
  it("does not create negative savings or cost", () => {
    const result = calculate([workload({ requests: 0 })]);
    expect(result.optimizedTotal).toBe(0);
    expect(result.savings).toBe(0);
  });
});
