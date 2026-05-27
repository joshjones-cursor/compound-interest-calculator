import type { CalculatorInputs } from "../types";

export interface Preset {
  id: string;
  label: string;
  description: string;
  inputs: CalculatorInputs;
}

/**
 * Stubbed preset scenarios. In a production app these might come from an API
 * that returns historical asset-class returns; here they are local constants
 * so the app stays 100% static.
 */
export const PRESETS: Preset[] = [
  {
    id: "hysa",
    label: "High-yield savings (4%)",
    description: "Conservative cash savings, monthly compounding.",
    inputs: {
      startingBalance: 10_000,
      years: 10,
      annualRatePct: 4,
      frequency: "monthly",
      recurringPerPeriod: 0,
      lumpSums: [],
    },
  },
  {
    id: "index",
    label: "Broad index fund (7%)",
    description: "Long-horizon equities at a historical average return.",
    inputs: {
      startingBalance: 10_000,
      years: 30,
      annualRatePct: 7,
      frequency: "monthly",
      recurringPerPeriod: 500,
      lumpSums: [],
    },
  },
  {
    id: "conservative",
    label: "Balanced 60/40 (5%)",
    description: "Mixed equity/bond portfolio.",
    inputs: {
      startingBalance: 25_000,
      years: 20,
      annualRatePct: 5,
      frequency: "monthly",
      recurringPerPeriod: 250,
      lumpSums: [],
    },
  },
  {
    id: "bonus",
    label: "Bonus injection demo",
    description: "$10k starting, +$5k bonus at year 5, withdrawal at year 20.",
    inputs: {
      startingBalance: 10_000,
      years: 30,
      annualRatePct: 7,
      frequency: "monthly",
      recurringPerPeriod: 200,
      lumpSums: [
        { year: 5, amount: 5_000, id: "demo-1" },
        { year: 20, amount: -10_000, id: "demo-2" },
      ],
    },
  },
];
