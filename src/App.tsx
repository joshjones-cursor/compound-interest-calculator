import { useCalculator } from "./hooks/useCalculator";
import { InputsPanel } from "./components/InputsPanel";
import { LumpSumsEditor } from "./components/LumpSumsEditor";
import { ResultsSummary } from "./components/ResultsSummary";
import { GrowthChart } from "./components/GrowthChart";
import { YearTable } from "./components/YearTable";

export default function App() {
  const {
    inputs,
    compareEnabled,
    setCompareEnabled,
    comparisonInputs,
    setField,
    setComparisonField,
    addLumpSum,
    updateLumpSum,
    removeLumpSum,
    addComparisonLumpSum,
    updateComparisonLumpSum,
    removeComparisonLumpSum,
    applyPreset,
    applyComparisonPreset,
    reset,
    resetComparison,
    projection,
    comparisonProjection,
    shareUrl,
  } = useCalculator();

  const baseLabel = "Scenario A";
  const comparisonLabel = "Scenario B";

  return (
    <div
      className={`mx-auto flex min-h-full flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 ${
        compareEnabled ? "max-w-7xl" : "max-w-6xl"
      }`}
    >
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Compound Interest Calculator
        </h1>
        <p className="text-sm text-ink-500">
          Model how a balance grows over time with adjustable inputs and ad-hoc
          lump sums. State is encoded in the URL — copy the link to share your
          scenario.
        </p>
      </header>

      <section className="card flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-ink-900"
            htmlFor="compare-mode"
          >
            <input
              id="compare-mode"
              className="h-4 w-4 rounded border-slate-300 accent-accent-600 focus:ring-accent-500"
              type="checkbox"
              checked={compareEnabled}
              onChange={(e) => setCompareEnabled(e.target.checked)}
            />
            Compare
          </label>
          <p className="mt-1 text-xs text-ink-500">
            Check compare to enter a second scenario and see differences in the
            results.
          </p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_1fr]">
        <div
          className={
            compareEnabled
              ? "grid gap-6 lg:grid-cols-2 xl:grid-cols-1"
              : "flex flex-col gap-6"
          }
        >
          <div className="flex flex-col gap-6">
            <InputsPanel
              inputs={inputs}
              setField={setField}
              applyPreset={applyPreset}
              reset={reset}
              title={compareEnabled ? `${baseLabel} inputs` : "Inputs"}
              description={
                compareEnabled ? "The baseline scenario for comparison." : undefined
              }
              idPrefix="scenario-a"
            />
            <LumpSumsEditor
              lumpSums={inputs.lumpSums}
              maxYear={inputs.years}
              addLumpSum={addLumpSum}
              updateLumpSum={updateLumpSum}
              removeLumpSum={removeLumpSum}
              title={compareEnabled ? `${baseLabel} lump sums` : "Lump sums"}
              idPrefix="scenario-a-lump-sums"
            />
          </div>

          {compareEnabled ? (
            <div className="flex flex-col gap-6">
              <InputsPanel
                inputs={comparisonInputs}
                setField={setComparisonField}
                applyPreset={applyComparisonPreset}
                reset={resetComparison}
                title={`${comparisonLabel} inputs`}
                description="The alternative scenario to compare against the baseline."
                idPrefix="scenario-b"
              />
              <LumpSumsEditor
                lumpSums={comparisonInputs.lumpSums}
                maxYear={comparisonInputs.years}
                addLumpSum={addComparisonLumpSum}
                updateLumpSum={updateComparisonLumpSum}
                removeLumpSum={removeComparisonLumpSum}
                title={`${comparisonLabel} lump sums`}
                idPrefix="scenario-b-lump-sums"
              />
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-6">
          <ResultsSummary
            summary={projection.summary}
            startingBalance={inputs.startingBalance}
            years={inputs.years}
            shareUrl={shareUrl}
            comparison={
              compareEnabled
                ? {
                    summary: comparisonProjection.summary,
                    startingBalance: comparisonInputs.startingBalance,
                    years: comparisonInputs.years,
                  }
                : undefined
            }
            baseLabel={baseLabel}
            comparisonLabel={comparisonLabel}
          />
          <GrowthChart
            series={projection.series}
            comparisonSeries={
              compareEnabled ? comparisonProjection.series : undefined
            }
            baseLabel={baseLabel}
            comparisonLabel={comparisonLabel}
          />
          <YearTable
            series={projection.series}
            comparisonSeries={
              compareEnabled ? comparisonProjection.series : undefined
            }
            baseLabel={baseLabel}
            comparisonLabel={comparisonLabel}
          />
        </div>
      </div>

      <footer className="pt-4 text-center text-xs text-ink-500">
        Built as a static site. No external APIs. See{" "}
        <a className="underline" href="./prd.md">
          prd.md
        </a>{" "}
        for the spec.
      </footer>
    </div>
  );
}
