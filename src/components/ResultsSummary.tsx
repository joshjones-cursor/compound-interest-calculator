import type { ProjectionSummary } from "../types";
import { formatCurrency } from "../lib/finance";

interface Props {
  summary: ProjectionSummary;
  startingBalance: number;
  years: number;
  shareUrl: string;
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

export function ResultsSummary({ summary, startingBalance, years, shareUrl }: Props) {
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
        <h2 className="text-lg font-semibold">Results</h2>
        <button className="btn-secondary" type="button" onClick={copyShareUrl}>
          Copy share link
        </button>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`Balance after ${years} yrs`} value={formatCurrency(summary.finalBalance)} />
        <Stat label="Total contributions" value={formatCurrency(summary.totalContributions)} />
        <Stat label="Net lump sums" value={formatCurrency(summary.totalLumpSums)} />
        <Stat label="Interest earned" value={formatCurrency(summary.totalInterest)} />
      </div>
      <p className="text-xs text-ink-500">
        Starting from {formatCurrency(startingBalance)}, final balance grows by{" "}
        {summary.finalBalance > 0 && startingBalance > 0
          ? `${((summary.finalBalance / startingBalance - 1) * 100).toFixed(1)}%`
          : "—"}{" "}
        relative to the starting balance (excluding ongoing contributions).
      </p>
    </section>
  );
}
