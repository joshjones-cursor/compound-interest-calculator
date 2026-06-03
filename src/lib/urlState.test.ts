import { describe, expect, it } from "vitest";
import {
  DEFAULT_INPUTS,
  decodeCalculatorState,
  encodeCalculatorState,
  encodeInputs,
} from "./urlState";
import type { CalculatorInputs } from "../types";

function comparisonInputs(
  overrides: Partial<CalculatorInputs> = {}
): CalculatorInputs {
  return {
    ...DEFAULT_INPUTS,
    startingBalance: 25_000,
    years: 20,
    annualRatePct: 5,
    recurringPerPeriod: 250,
    lumpSums: [{ year: 3, amount: 5_000, id: "test-lump" }],
    ...overrides,
  };
}

describe("calculator URL state", () => {
  it("keeps existing single-scenario input encoding unchanged", () => {
    const params = encodeInputs(DEFAULT_INPUTS);

    expect(params.get("b")).toBe(String(DEFAULT_INPUTS.startingBalance));
    expect(params.get("y")).toBe(String(DEFAULT_INPUTS.years));
    expect(params.get("r")).toBe(String(DEFAULT_INPUTS.annualRatePct));
    expect(params.get("f")).toBe(DEFAULT_INPUTS.frequency);
    expect(params.has("compare")).toBe(false);
    expect(params.has("cmp_b")).toBe(false);
  });

  it("omits comparison inputs when compare mode is disabled", () => {
    const params = encodeCalculatorState(
      DEFAULT_INPUTS,
      false,
      comparisonInputs()
    );

    expect(params.has("compare")).toBe(false);
    expect(params.has("cmp_b")).toBe(false);
  });

  it("round-trips enabled comparison state", () => {
    const comparison = comparisonInputs();
    const params = encodeCalculatorState(DEFAULT_INPUTS, true, comparison);
    const decoded = decodeCalculatorState(params);

    expect(params.get("compare")).toBe("1");
    expect(params.get("cmp_b")).toBe(String(comparison.startingBalance));
    expect(params.get("cmp_y")).toBe(String(comparison.years));
    expect(params.get("cmp_l")).toBe("3:5000");

    expect(decoded.compareEnabled).toBe(true);
    expect(decoded.inputs).toEqual(DEFAULT_INPUTS);
    expect(decoded.comparisonInputs).toMatchObject({
      startingBalance: comparison.startingBalance,
      years: comparison.years,
      annualRatePct: comparison.annualRatePct,
      frequency: comparison.frequency,
      recurringPerPeriod: comparison.recurringPerPeriod,
    });
    expect(decoded.comparisonInputs.lumpSums).toEqual([
      { year: 3, amount: 5_000, id: "url-0" },
    ]);
  });
});
