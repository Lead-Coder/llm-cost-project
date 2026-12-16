import { describe, expect, it } from "vitest";
import { validateIntake } from "./intake.js";

const valid = { workloads: [{ name: "Support", modelId: "gpt-5.4", requests: 5000, inputTokens: 1000, outputTokens: 200, task: "chat", quality: "good", repeatedPrefix: .4, batchShare: .2, easyShare: .3, inferred: ["inputTokens"] }] };
describe("LLM intake schema", () => {
  it("accepts a bounded, typed workload draft", () => { expect(validateIntake(valid)).toEqual(valid); });
  it("rejects unknown models and malformed task values", () => {
    expect(validateIntake({ workloads: [{ ...valid.workloads[0], modelId: "made-up-model" }] })).toBeNull();
    expect(validateIntake({ workloads: [{ ...valid.workloads[0], task: "do-everything" }] })).toBeNull();
  });
  it("rejects output outside numeric bounds and empty arrays", () => {
    expect(validateIntake({ workloads: [{ ...valid.workloads[0], requests: -1 }] })).toBeNull();
    expect(validateIntake({ workloads: [] })).toBeNull();
  });
});
