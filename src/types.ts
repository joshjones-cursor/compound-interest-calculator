export type Frequency = "annual" | "monthly" | "daily";

export interface LumpSum {
  /** 1-based year in which the lump sum is applied (after that year's interest). */
  year: number;
  /** Positive = contribution, negative = withdrawal. */
  amount: number;
  /** Stable client-side id for React keys. Not persisted in URL. */
  id?: string;
}

export interface CalculatorInputs {
  startingBalance: number;
  years: number;
  annualRatePct: number;
  frequency: Frequency;
  recurringPerPeriod: number;
  lumpSums: LumpSum[];
}

export interface CalculatorState {
  inputs: CalculatorInputs;
  compareEnabled: boolean;
  comparisonInputs: CalculatorInputs;
}

export interface YearPoint {
  year: number;
  startingBalance: number;
  contributions: number;
  interest: number;
  lumpSum: number;
  endingBalance: number;
}

export interface ProjectionSummary {
  finalBalance: number;
  totalContributions: number;
  totalInterest: number;
  totalLumpSums: number;
}

export interface Projection {
  series: YearPoint[];
  summary: ProjectionSummary;
}
