import type { YearPoint } from "../types";
import { formatCurrency } from "../lib/finance";

interface Props {
  series: YearPoint[];
}

export function YearTable({ series }: Props) {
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
