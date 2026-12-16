import { describe, expect, it } from "vitest";
import { calculate } from "./estimate";
import { DEFAULT_WORKLOAD } from "./types";

describe("browser estimate", () => {
  it("returns usable results for the starter workload", () => {
    const w = { ...DEFAULT_WORKLOAD(), id: "test", requests: 10_000 };
    const estimate = calculate([w]);
    expect(estimate.lines).toHaveLength(1);
    expect(estimate.currentTotal).toBeGreaterThanOrEqual(estimate.optimizedTotal);
  });
  it("never subtracts a discount twice for 100% batch and cache share", () => {
    const w = { ...DEFAULT_WORKLOAD(), id: "test", repeatedPrefix: 1, batchShare: 1, easyShare: 1 };
    const result = calculate([w]).lines[0];
    expect(result.levers.caching).toBe(0);
    expect(result.levers.routing).toBe(0);
  });
  it("rejects workload volumes outside the documented limits", () => {
    const w = { ...DEFAULT_WORKLOAD(), id: "test", requests: 1_000_000_001 };
    expect(() => calculate([w])).toThrow("Check workload names");
  });
});
