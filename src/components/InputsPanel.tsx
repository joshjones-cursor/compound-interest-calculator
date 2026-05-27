import type { CalculatorInputs, Frequency } from "../types";
import { PRESETS } from "../data/presets";

interface Props {
  inputs: CalculatorInputs;
  setField: <K extends keyof CalculatorInputs>(
    key: K,
    value: CalculatorInputs[K]
  ) => void;
  applyPreset: (preset: CalculatorInputs) => void;
  reset: () => void;
}

const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: "annual", label: "Annual" },
  { value: "monthly", label: "Monthly" },
  { value: "daily", label: "Daily" },
];

export function InputsPanel({ inputs, setField, applyPreset, reset }: Props) {
  return (
    <section className="card flex flex-col gap-5">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Inputs</h2>
        <button className="btn-ghost" type="button" onClick={reset}>
          Reset
        </button>
      </header>

      <div className="field">
        <label className="field-label" htmlFor="preset">
          Preset scenario
        </label>
        <select
          id="preset"
          className="input"
          value=""
          onChange={(e) => {
            const preset = PRESETS.find((p) => p.id === e.target.value);
            if (preset) applyPreset(preset.inputs);
          }}
        >
          <option value="" disabled>
            Choose a starting point…
          </option>
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="field">
          <label className="field-label" htmlFor="startingBalance">
            Starting balance
          </label>
          <input
            id="startingBalance"
            className="input"
            type="number"
            min={0}
            step={100}
            value={inputs.startingBalance}
            onChange={(e) => setField("startingBalance", Number(e.target.value))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="years">
            Years
          </label>
          <input
            id="years"
            className="input"
            type="number"
            min={1}
            max={60}
            step={1}
            value={inputs.years}
            onChange={(e) =>
              setField(
                "years",
                Math.min(60, Math.max(1, Math.round(Number(e.target.value))))
              )
            }
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="rate">
            Annual rate (%)
          </label>
          <input
            id="rate"
            className="input"
            type="number"
            min={-20}
            max={30}
            step={0.1}
            value={inputs.annualRatePct}
            onChange={(e) => setField("annualRatePct", Number(e.target.value))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="frequency">
            Compounding
          </label>
          <select
            id="frequency"
            className="input"
            value={inputs.frequency}
            onChange={(e) => setField("frequency", e.target.value as Frequency)}
          >
            {FREQUENCY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field col-span-2">
          <label className="field-label" htmlFor="recurring">
            Recurring contribution per period
          </label>
          <input
            id="recurring"
            className="input"
            type="number"
            step={50}
            value={inputs.recurringPerPeriod}
            onChange={(e) =>
              setField("recurringPerPeriod", Number(e.target.value))
            }
          />
          <p className="text-xs text-ink-500">
            Applied at the end of each {inputs.frequency} period. Use a negative
            value to model regular withdrawals.
          </p>
        </div>
      </div>
    </section>
  );
}
