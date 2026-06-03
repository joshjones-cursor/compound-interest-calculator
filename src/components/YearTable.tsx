import type { YearPoint } from "../types";
import { formatCurrency, formatSignedCurrency } from "../lib/finance";

interface Props {
  series: YearPoint[];
  comparisonSeries?: YearPoint[];
  baseLabel?: string;
  comparisonLabel?: string;
}

function deltaClassName(value: number): string {
  if (value > 0) return "text-accent-600";
  if (value < 0) return "text-red-600";
  return "text-ink-500";
}

function formatOptionalCurrency(value: number | undefined): string {
  return value === undefined ? "—" : formatCurrency(value);
}

function formatOptionalDelta(
  baseValue: number | undefined,
  comparisonValue: number | undefined
): { value: string; className: string } {
  if (baseValue === undefined || comparisonValue === undefined) {
    return { value: "—", className: "text-ink-500" };
  }

  const difference = comparisonValue - baseValue;
  return {
    value: formatSignedCurrency(difference),
    className: deltaClassName(difference),
  };
}

export function YearTable({
  series,
  comparisonSeries,
  baseLabel = "Scenario A",
  comparisonLabel = "Scenario B",
}: Props) {
  if (comparisonSeries) {
    const maxYear = Math.max(series.length, comparisonSeries.length);
    const baseByYear = new Map(series.map((p) => [p.year, p]));
    const comparisonByYear = new Map(comparisonSeries.map((p) => [p.year, p]));
    const rows = Array.from({ length: maxYear }, (_, index) => {
      const year = index + 1;
      const basePoint = baseByYear.get(year);
      const comparisonPoint = comparisonByYear.get(year);

      return {
        year,
        basePoint,
        comparisonPoint,
        endingDelta: formatOptionalDelta(
          basePoint?.endingBalance,
          comparisonPoint?.endingBalance
        ),
        interestDelta: formatOptionalDelta(
          basePoint?.interest,
          comparisonPoint?.interest
        ),
        contributionDelta: formatOptionalDelta(
          basePoint?.contributions,
          comparisonPoint?.contributions
        ),
        lumpSumDelta: formatOptionalDelta(
          basePoint?.lumpSum,
          comparisonPoint?.lumpSum
        ),
      };
    });

    return (
      <section className="card flex flex-col gap-3">
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Year-by-year comparison</h2>
        </header>
        <div className="max-h-80 overflow-auto rounded-md border border-slate-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-3 py-2 text-left">Year</th>
                <th className="px-3 py-2 text-right">{baseLabel} ending</th>
                <th className="px-3 py-2 text-right">
                  {comparisonLabel} ending
                </th>
                <th className="px-3 py-2 text-right">Ending diff</th>
                <th className="px-3 py-2 text-right">Interest diff</th>
                <th className="px-3 py-2 text-right">Contribution diff</th>
                <th className="px-3 py-2 text-right">Lump sum diff</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.year} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium text-ink-700">
                    {row.year}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    {formatOptionalCurrency(row.basePoint?.endingBalance)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    {formatOptionalCurrency(row.comparisonPoint?.endingBalance)}
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2 text-right font-semibold ${row.endingDelta.className}`}
                  >
                    {row.endingDelta.value}
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2 text-right ${row.interestDelta.className}`}
                  >
                    {row.interestDelta.value}
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2 text-right ${row.contributionDelta.className}`}
                  >
                    {row.contributionDelta.value}
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-2 text-right ${row.lumpSumDelta.className}`}
                  >
                    {row.lumpSumDelta.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <section className="card flex flex-col gap-3">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Year-by-year breakdown</h2>
      </header>
      <div className="max-h-80 overflow-auto rounded-md border border-slate-200">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-3 py-2 text-left">Year</th>
              <th className="px-3 py-2 text-right">Starting</th>
              <th className="px-3 py-2 text-right">Contributions</th>
              <th className="px-3 py-2 text-right">Interest</th>
              <th className="px-3 py-2 text-right">Lump sum</th>
              <th className="px-3 py-2 text-right">Ending</th>
            </tr>
          </thead>
          <tbody>
            {series.map((p) => (
              <tr key={p.year} className="border-t border-slate-100">
                <td className="px-3 py-2 font-medium text-ink-700">{p.year}</td>
                <td className="px-3 py-2 text-right">{formatCurrency(p.startingBalance)}</td>
                <td className="px-3 py-2 text-right">{formatCurrency(p.contributions)}</td>
                <td className="px-3 py-2 text-right">{formatCurrency(p.interest)}</td>
                <td
                  className={
                    "px-3 py-2 text-right " +
                    (p.lumpSum > 0
                      ? "text-accent-600"
                      : p.lumpSum < 0
                        ? "text-red-600"
                        : "text-ink-500")
                  }
                >
                  {p.lumpSum === 0 ? "—" : formatCurrency(p.lumpSum)}
                </td>
                <td className="px-3 py-2 text-right font-semibold text-ink-900">
                  {formatCurrency(p.endingBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
