import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { YearPoint } from "../types";
import { formatCurrency } from "../lib/finance";

interface Props {
  series: YearPoint[];
  comparisonSeries?: YearPoint[];
  baseLabel?: string;
  comparisonLabel?: string;
}

export function GrowthChart({
  series,
  comparisonSeries,
  baseLabel = "Scenario A",
  comparisonLabel = "Scenario B",
}: Props) {
  const maxYear = Math.max(series.length, comparisonSeries?.length ?? 0);
  const comparisonByYear = new Map(
    comparisonSeries?.map((p) => [p.year, p]) ?? []
  );
  const baseByYear = new Map(series.map((p) => [p.year, p]));
  const chartData = Array.from({ length: maxYear }, (_, index) => {
    const year = index + 1;
    const basePoint = baseByYear.get(year);
    const comparisonPoint = comparisonByYear.get(year);

    return {
      year,
      balance: basePoint ? Math.round(basePoint.endingBalance) : null,
      comparisonBalance: comparisonPoint
        ? Math.round(comparisonPoint.endingBalance)
        : null,
      lumpSum: basePoint?.lumpSum ?? 0,
      comparisonLumpSum: comparisonPoint?.lumpSum ?? 0,
    };
  });

  const lumpMarkers = chartData.filter(
    (p) => p.lumpSum !== 0 && p.balance !== null
  );
  const comparisonLumpMarkers = chartData.filter(
    (p) => p.comparisonLumpSum !== 0 && p.comparisonBalance !== null
  );
  const isComparing = comparisonSeries !== undefined;

  return (
    <section className="card flex flex-col gap-3">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Growth over time</h2>
        <p className="text-xs text-ink-500">
          {isComparing
            ? "Compare ending balances by year. Dots mark lump sum events."
            : "Dots mark years with a lump sum event."}
        </p>
      </header>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient
                id="comparisonBalanceFill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#f54e00" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#f54e00" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="year"
              tickFormatter={(v) => `Y${v}`}
              stroke="#64748b"
              fontSize={12}
            />
            <YAxis
              tickFormatter={(v) =>
                Intl.NumberFormat(undefined, {
                  notation: "compact",
                  maximumFractionDigits: 1,
                }).format(v as number)
              }
              stroke="#64748b"
              fontSize={12}
              width={64}
            />
            <Tooltip
              formatter={(value, name) => [
                value == null ? "—" : formatCurrency(Number(value)),
                name === "comparisonBalance" ? comparisonLabel : baseLabel,
              ]}
              labelFormatter={(label) => `Year ${label}`}
              contentStyle={{ borderRadius: 8, borderColor: "#e2e8f0" }}
            />
            {isComparing ? <Legend /> : null}
            <Area
              type="monotone"
              dataKey="balance"
              name={baseLabel}
              stroke="#059669"
              strokeWidth={2}
              fill="url(#balanceFill)"
              connectNulls
            />
            {isComparing ? (
              <Area
                type="monotone"
                dataKey="comparisonBalance"
                name={comparisonLabel}
                stroke="#f54e00"
                strokeWidth={2}
                fill="url(#comparisonBalanceFill)"
                connectNulls
              />
            ) : null}
            {lumpMarkers.map((m) => (
              <ReferenceDot
                key={`base-${m.year}`}
                x={m.year}
                y={m.balance ?? 0}
                r={5}
                fill={m.lumpSum >= 0 ? "#059669" : "#dc2626"}
                stroke="white"
                strokeWidth={2}
              />
            ))}
            {comparisonLumpMarkers.map((m) => (
              <ReferenceDot
                key={`comparison-${m.year}`}
                x={m.year}
                y={m.comparisonBalance ?? 0}
                r={5}
                fill={m.comparisonLumpSum >= 0 ? "#f54e00" : "#dc2626"}
                stroke="white"
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
