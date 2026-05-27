import { useCalculator } from "./hooks/useCalculator";
import { InputsPanel } from "./components/InputsPanel";
import { LumpSumsEditor } from "./components/LumpSumsEditor";
import { ResultsSummary } from "./components/ResultsSummary";
import { GrowthChart } from "./components/GrowthChart";
import { YearTable } from "./components/YearTable";

export default function App() {
  const {
    inputs,
    setField,
    addLumpSum,
    updateLumpSum,
    removeLumpSum,
    applyPreset,
    reset,
    projection,
    shareUrl,
  } = useCalculator();

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
        <div className="flex flex-col gap-6">
          <InputsPanel
            inputs={inputs}
            setField={setField}
            applyPreset={applyPreset}
            reset={reset}
          />
          <LumpSumsEditor
            lumpSums={inputs.lumpSums}
            maxYear={inputs.years}
            addLumpSum={addLumpSum}
            updateLumpSum={updateLumpSum}
            removeLumpSum={removeLumpSum}
          />
        </div>

        <div className="flex flex-col gap-6">
          <ResultsSummary
            summary={projection.summary}
            startingBalance={inputs.startingBalance}
            years={inputs.years}
            shareUrl={shareUrl}
          />
          <GrowthChart series={projection.series} />
          <YearTable series={projection.series} />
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
