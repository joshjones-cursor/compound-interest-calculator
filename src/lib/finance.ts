import type {
  CalculatorInputs,
  Frequency,
  Projection,
  YearPoint,
} from "../types";

const PERIODS_PER_YEAR: Record<Frequency, number> = {
  annual: 1,
  monthly: 12,
  daily: 365,
};

export function periodsPerYear(frequency: Frequency): number {
  return PERIODS_PER_YEAR[frequency];
}

/**
 * Run a compound interest projection year-by-year.
 *
 * Within each year we step through compounding periods, accruing interest on
 * the running balance and applying the recurring contribution at the end of
 * each period (ordinary annuity). Lump sums for a given year are applied once
 * at year end, after that year's interest has been credited.
 */
export function projectBalance(inputs: CalculatorInputs): Projection {
  const {
    startingBalance,
    years,
    annualRatePct,
    frequency,
    recurringPerPeriod,
    lumpSums,
  } = inputs;

  const ppy = periodsPerYear(frequency);
  const periodRate = annualRatePct / 100 / ppy;

  const lumpsByYear = new Map<number, number>();
  for (const ls of lumpSums) {
    if (ls.year < 1 || ls.year > years) continue;
    lumpsByYear.set(ls.year, (lumpsByYear.get(ls.year) ?? 0) + ls.amount);
  }

  const series: YearPoint[] = [];
  let balance = startingBalance;
  let totalContributions = 0;
  let totalInterest = 0;
  let totalLumpSums = 0;

  for (let year = 1; year <= years; year++) {
    const yearStart = balance;
    let interestThisYear = 0;
    let contributionsThisYear = 0;

    for (let p = 0; p < ppy; p++) {
      const interest = balance * periodRate;
      balance += interest;
      interestThisYear += interest;

      if (recurringPerPeriod !== 0) {
        balance += recurringPerPeriod;
        contributionsThisYear += recurringPerPeriod;
      }
    }

    const lump = lumpsByYear.get(year) ?? 0;
    if (lump !== 0) {
      balance += lump;
      totalLumpSums += lump;
    }

    totalContributions += contributionsThisYear;
    totalInterest += interestThisYear;

    series.push({
      year,
      startingBalance: yearStart,
      contributions: contributionsThisYear,
      interest: interestThisYear,
      lumpSum: lump,
      endingBalance: balance,
    });
  }

  return {
    series,
    summary: {
      finalBalance: balance,
      totalContributions,
      totalInterest,
      totalLumpSums,
    },
  };
}

export function formatCurrency(
  value: number,
  currency: string = "USD",
  maximumFractionDigits = 0
): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits,
  }).format(value);
}

export function formatSignedCurrency(
  value: number,
  currency: string = "USD",
  maximumFractionDigits = 0
): string {
  if (value === 0) return formatCurrency(0, currency, maximumFractionDigits);

  const sign = value > 0 ? "+" : "-";
  return `${sign}${formatCurrency(
    Math.abs(value),
    currency,
    maximumFractionDigits
  )}`;
}
