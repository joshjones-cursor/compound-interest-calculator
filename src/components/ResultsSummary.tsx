import type { ProjectionSummary } from "../types";
import { formatCurrency, formatSignedCurrency } from "../lib/finance";

interface Props {
  summary: ProjectionSummary;
  startingBalance: number;
  years: number;
  shareUrl: string;
  comparison?: {
    summary: ProjectionSummary;
    startingBalance: number;
    years: number;
  };
  baseLabel?: string;
  comparisonLabel?: string;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-ink-500">
        {label}
      </div>
      <div className="mt-1 text-2xl font-semibold text-ink-900">{value}</div>
    </div>
  );
}

function deltaClassName(value: number): string {
  if (value > 0) return "text-accent-600";
  if (value < 0) return "text-red-600";
  return "text-ink-500";
}

function DifferenceStat({
  label,
  baseValue,
  comparisonValue,
  baseLabel,
  comparisonLabel,
}: {
  label: string;
  baseValue: number;
  comparisonValue: number;
  baseLabel: string;
  comparisonLabel: string;
}) {
  const difference = comparisonValue - baseValue;
  const percentDifference =
    baseValue !== 0 ? `${difference >= 0 ? "+" : ""}${((difference / baseValue) * 100).toFixed(1)}%` : "n/a";

  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-ink-500">
        {label}
      </div>
      <dl className="mt-2 flex flex-col gap-1 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-500">{baseLabel}</dt>
          <dd className="font-medium text-ink-900">{formatCurrency(baseValue)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-500">{comparisonLabel}</dt>
          <dd className="font-medium text-ink-900">
            {formatCurrency(comparisonValue)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-1">
          <dt className="text-ink-500">Difference</dt>
          <dd className={`font-semibold ${deltaClassName(difference)}`}>
            {formatSignedCurrency(difference)}{" "}
            <span className="text-xs font-medium text-ink-500">
              ({percentDifference})
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function ResultsSummary({
  summary,
  startingBalance,
  years,
  shareUrl,
  comparison,
  baseLabel = "Scenario A",
  comparisonLabel = "Scenario B",
}: Props) {
  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard may be unavailable (e.g. insecure context); silently no-op.
    }
  };

  return (
    <section className="card flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {comparison ? "Comparison results" : "Results"}
        </h2>
        <button className="btn-secondary" type="button" onClick={copyShareUrl}>
          Copy share link
        </button>
      </header>
      {comparison ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <DifferenceStat
              label={`Final balance (${years} / ${comparison.years} yrs)`}
              baseValue={summary.finalBalance}
              comparisonValue={comparison.summary.finalBalance}
              baseLabel={baseLabel}
              comparisonLabel={comparisonLabel}
            />
            <DifferenceStat
              label="Total contributions"
              baseValue={summary.totalContributions}
              comparisonValue={comparison.summary.totalContributions}
              baseLabel={baseLabel}
              comparisonLabel={comparisonLabel}
            />
            <DifferenceStat
              label="Net lump sums"
              baseValue={summary.totalLumpSums}
              comparisonValue={comparison.summary.totalLumpSums}
              baseLabel={baseLabel}
              comparisonLabel={comparisonLabel}
            />
            <DifferenceStat
              label="Interest earned"
              baseValue={summary.totalInterest}
              comparisonValue={comparison.summary.totalInterest}
              baseLabel={baseLabel}
              comparisonLabel={comparisonLabel}
            />
          </div>
          <p className="text-xs text-ink-500">
            {baseLabel} starts from {formatCurrency(startingBalance)};{" "}
            {comparisonLabel} starts from{" "}
            {formatCurrency(comparison.startingBalance)}.
          </p>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label={`Balance after ${years} yrs`}
              value={formatCurrency(summary.finalBalance)}
            />
            <Stat
              label="Total contributions"
              value={formatCurrency(summary.totalContributions)}
            />
            <Stat
              label="Net lump sums"
              value={formatCurrency(summary.totalLumpSums)}
            />
            <Stat
              label="Interest earned"
              value={formatCurrency(summary.totalInterest)}
            />
          </div>
          <p className="text-xs text-ink-500">
            Starting from {formatCurrency(startingBalance)}, final balance grows
            by{" "}
            {summary.finalBalance > 0 && startingBalance > 0
              ? `${((summary.finalBalance / startingBalance - 1) * 100).toFixed(1)}%`
              : "—"}{" "}
            relative to the starting balance (excluding ongoing contributions).
          </p>
        </>
      )}
    </section>
  );
}
