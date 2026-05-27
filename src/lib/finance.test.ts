import { describe, expect, it } from "vitest";
import { projectBalance } from "./finance";
import type { CalculatorInputs } from "../types";

function baseInputs(overrides: Partial<CalculatorInputs> = {}): CalculatorInputs {
  return {
    startingBalance: 10_000,
    years: 10,
    annualRatePct: 0,
    frequency: "annual",
    recurringPerPeriod: 0,
    lumpSums: [],
    ...overrides,
  };
}

describe("projectBalance", () => {
  it("returns the starting balance unchanged at 0% with no contributions", () => {
    const { series, summary } = projectBalance(baseInputs());
    expect(series).toHaveLength(10);
    expect(summary.finalBalance).toBeCloseTo(10_000, 6);
    expect(summary.totalInterest).toBeCloseTo(0, 6);
    expect(summary.totalContributions).toBe(0);
  });

  it("matches the closed-form P*(1+r)^n for annual compounding, no contributions", () => {
    const inputs = baseInputs({ annualRatePct: 7, years: 30 });
    const expected = 10_000 * Math.pow(1.07, 30);
    const { summary } = projectBalance(inputs);
    expect(summary.finalBalance).toBeCloseTo(expected, 4);
  });

  it("monthly compounding produces a higher balance than annual at the same nominal rate", () => {
    const annual = projectBalance(
      baseInputs({ annualRatePct: 7, years: 30, frequency: "annual" })
    ).summary.finalBalance;
    const monthly = projectBalance(
      baseInputs({ annualRatePct: 7, years: 30, frequency: "monthly" })
    ).summary.finalBalance;
    expect(monthly).toBeGreaterThan(annual);
  });

  it("daily compounding is between monthly and the continuous limit", () => {
    const r = 0.07;
    const n = 30;
    const monthly = projectBalance(
      baseInputs({ annualRatePct: 7, years: 30, frequency: "monthly" })
    ).summary.finalBalance;
    const daily = projectBalance(
      baseInputs({ annualRatePct: 7, years: 30, frequency: "daily" })
    ).summary.finalBalance;
    const continuous = 10_000 * Math.exp(r * n);
    expect(daily).toBeGreaterThan(monthly);
    expect(daily).toBeLessThan(continuous + 1);
  });

  it("applies a single positive lump sum that compounds for the remaining years", () => {
    const baseline = projectBalance(
      baseInputs({ annualRatePct: 7, years: 30 })
    ).summary.finalBalance;
    const withLump = projectBalance(
      baseInputs({
        annualRatePct: 7,
        years: 30,
        lumpSums: [{ year: 5, amount: 5_000 }],
      })
    ).summary.finalBalance;
    // Lump sum applied at end of year 5 compounds for 25 more years.
    const expectedDelta = 5_000 * Math.pow(1.07, 25);
    expect(withLump - baseline).toBeCloseTo(expectedDelta, 2);
  });

  it("treats a negative lump sum as a withdrawal", () => {
    const baseline = projectBalance(
      baseInputs({ annualRatePct: 5, years: 20 })
    ).summary.finalBalance;
    const withWithdraw = projectBalance(
      baseInputs({
        annualRatePct: 5,
        years: 20,
        lumpSums: [{ year: 10, amount: -3_000 }],
      })
    ).summary.finalBalance;
    expect(withWithdraw).toBeLessThan(baseline);
    expect(baseline - withWithdraw).toBeCloseTo(3_000 * Math.pow(1.05, 10), 2);
  });

  it("ignores lump sums outside the time range", () => {
    const { summary: a } = projectBalance(
      baseInputs({
        annualRatePct: 5,
        years: 10,
        lumpSums: [{ year: 99, amount: 100_000 }],
      })
    );
    const { summary: b } = projectBalance(
      baseInputs({ annualRatePct: 5, years: 10 })
    );
    expect(a.finalBalance).toBeCloseTo(b.finalBalance, 6);
  });

  it("recurring contributions accumulate into totalContributions", () => {
    const { summary } = projectBalance(
      baseInputs({
        annualRatePct: 0,
        years: 5,
        frequency: "monthly",
        recurringPerPeriod: 100,
      })
    );
    expect(summary.totalContributions).toBeCloseTo(100 * 12 * 5, 6);
    expect(summary.finalBalance).toBeCloseTo(10_000 + 100 * 12 * 5, 6);
  });

  it("series length equals years and reports per-year breakdown", () => {
    const { series } = projectBalance(baseInputs({ years: 7, annualRatePct: 4 }));
    expect(series).toHaveLength(7);
    expect(series[0].year).toBe(1);
    expect(series[6].year).toBe(7);
    for (const point of series) {
      expect(point.endingBalance).toBeCloseTo(
        point.startingBalance + point.interest + point.contributions + point.lumpSum,
        6
      );
    }
  });
});
