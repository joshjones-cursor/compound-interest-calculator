import {
  Area,
  AreaChart,
  CartesianGrid,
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
}

export function GrowthChart({ series }: Props) {
  const chartData = series.map((p) => ({
    year: p.year,
    balance: Math.round(p.endingBalance),
    lumpSum: p.lumpSum,
  }));

  const lumpMarkers = chartData.filter((p) => p.lumpSum !== 0);

  return (
    <section className="card flex flex-col gap-3">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Growth over time</h2>
        <p className="text-xs text-ink-500">
          Dots mark years with a lump sum event.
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
              formatter={(v: number) => formatCurrency(v)}
              labelFormatter={(label) => `Year ${label}`}
              contentStyle={{ borderRadius: 8, borderColor: "#e2e8f0" }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#059669"
              strokeWidth={2}
              fill="url(#balanceFill)"
            />
            {lumpMarkers.map((m) => (
              <ReferenceDot
                key={m.year}
                x={m.year}
                y={m.balance}
                r={5}
                fill={m.lumpSum >= 0 ? "#059669" : "#dc2626"}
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
