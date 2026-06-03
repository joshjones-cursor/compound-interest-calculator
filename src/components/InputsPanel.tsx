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
  title?: string;
  description?: string;
  idPrefix?: string;
  resetLabel?: string;
}

const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: "annual", label: "Annual" },
  { value: "monthly", label: "Monthly" },
  { value: "daily", label: "Daily" },
];

export function InputsPanel({
  inputs,
  setField,
  applyPreset,
  reset,
  title = "Inputs",
  description,
  idPrefix = "inputs",
  resetLabel = "Reset",
}: Props) {
  const fieldId = (id: string) => `${idPrefix}-${id}`;

  return (
    <section className="card flex flex-col gap-5">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {description ? (
            <p className="text-xs text-ink-500">{description}</p>
          ) : null}
        </div>
        <button className="btn-ghost" type="button" onClick={reset}>
          {resetLabel}
        </button>
      </header>

      <div className="field">
        <label className="field-label" htmlFor={fieldId("preset")}>
          Preset scenario
        </label>
        <select
          id={fieldId("preset")}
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
          <label className="field-label" htmlFor={fieldId("startingBalance")}>
            Starting balance
          </label>
          <input
            id={fieldId("startingBalance")}
            className="input"
            type="number"
            min={0}
            step={100}
            value={inputs.startingBalance}
            onChange={(e) => setField("startingBalance", Number(e.target.value))}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor={fieldId("years")}>
            Years
          </label>
          <input
            id={fieldId("years")}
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
          <label className="field-label" htmlFor={fieldId("rate")}>
            Annual rate (%)
          </label>
          <input
            id={fieldId("rate")}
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
          <label className="field-label" htmlFor={fieldId("frequency")}>
            Compounding
          </label>
          <select
            id={fieldId("frequency")}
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
          <label className="field-label" htmlFor={fieldId("recurring")}>
            Recurring contribution per period
          </label>
          <input
            id={fieldId("recurring")}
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
