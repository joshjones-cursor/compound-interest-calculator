import type { CalculatorInputs, Frequency, LumpSum } from "../types";

export const DEFAULT_INPUTS: CalculatorInputs = {
  startingBalance: 10_000,
  years: 30,
  annualRatePct: 7,
  frequency: "monthly",
  recurringPerPeriod: 0,
  lumpSums: [],
};

const FREQUENCIES: ReadonlyArray<Frequency> = ["annual", "monthly", "daily"];

function clampNumber(value: number, min: number, max: number): number {
  if (Number.isNaN(value) || !Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function parseLumpSums(raw: string | null): LumpSum[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part, index): LumpSum | null => {
      const [yearStr, amountStr] = part.split(":");
      const year = Number(yearStr);
      const amount = Number(amountStr);
      if (!Number.isFinite(year) || !Number.isFinite(amount)) return null;
      return { year: Math.round(year), amount, id: `url-${index}` };
    })
    .filter((x): x is LumpSum => x !== null);
}

function serializeLumpSums(lumpSums: LumpSum[]): string {
  return lumpSums
    .filter((ls) => Number.isFinite(ls.year) && Number.isFinite(ls.amount))
    .map((ls) => `${ls.year}:${ls.amount}`)
    .join(",");
}

export function decodeInputs(params: URLSearchParams): CalculatorInputs {
  const startingBalance = clampNumber(
    Number(params.get("b") ?? DEFAULT_INPUTS.startingBalance),
    0,
    1_000_000_000
  );
  const years = Math.round(
    clampNumber(Number(params.get("y") ?? DEFAULT_INPUTS.years), 1, 60)
  );
  const annualRatePct = clampNumber(
    Number(params.get("r") ?? DEFAULT_INPUTS.annualRatePct),
    -20,
    30
  );
  const freqRaw = params.get("f") ?? DEFAULT_INPUTS.frequency;
  const frequency: Frequency = (FREQUENCIES as ReadonlyArray<string>).includes(
    freqRaw
  )
    ? (freqRaw as Frequency)
    : DEFAULT_INPUTS.frequency;
  const recurringPerPeriod = clampNumber(
    Number(params.get("c") ?? DEFAULT_INPUTS.recurringPerPeriod),
    -1_000_000,
    1_000_000
  );
  const lumpSums = parseLumpSums(params.get("l"));

  return {
    startingBalance,
    years,
    annualRatePct,
    frequency,
    recurringPerPeriod,
    lumpSums,
  };
}

export function encodeInputs(inputs: CalculatorInputs): URLSearchParams {
  const params = new URLSearchParams();
  params.set("b", String(inputs.startingBalance));
  params.set("y", String(inputs.years));
  params.set("r", String(inputs.annualRatePct));
  params.set("f", inputs.frequency);
  if (inputs.recurringPerPeriod !== 0) {
    params.set("c", String(inputs.recurringPerPeriod));
  }
  if (inputs.lumpSums.length > 0) {
    params.set("l", serializeLumpSums(inputs.lumpSums));
  }
  return params;
}
