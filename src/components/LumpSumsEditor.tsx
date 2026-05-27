import type { LumpSum } from "../types";

interface Props {
  lumpSums: LumpSum[];
  maxYear: number;
  addLumpSum: () => void;
  updateLumpSum: (id: string, patch: Partial<LumpSum>) => void;
  removeLumpSum: (id: string) => void;
}

export function LumpSumsEditor({
  lumpSums,
  maxYear,
  addLumpSum,
  updateLumpSum,
  removeLumpSum,
}: Props) {
  return (
    <section className="card flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Lump sums</h2>
          <p className="text-xs text-ink-500">
            One-off contributions or withdrawals. Use a negative amount to model
            a withdrawal.
          </p>
        </div>
        <button className="btn-primary" type="button" onClick={addLumpSum}>
          + Add
        </button>
      </header>

      {lumpSums.length === 0 ? (
        <p className="text-sm text-ink-500">No lump sums yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lumpSums.map((ls) => (
            <li
              key={ls.id}
              className="grid grid-cols-[1fr_2fr_auto] items-end gap-3"
            >
              <div className="field">
                <label
                  className="field-label"
                  htmlFor={`year-${ls.id}`}
                >
                  Year
                </label>
                <input
                  id={`year-${ls.id}`}
                  className="input"
                  type="number"
                  min={1}
                  max={maxYear}
                  step={1}
                  value={ls.year}
                  onChange={(e) =>
                    updateLumpSum(ls.id!, {
                      year: Math.min(
                        maxYear,
                        Math.max(1, Math.round(Number(e.target.value)))
                      ),
                    })
                  }
                />
              </div>
              <div className="field">
                <label
                  className="field-label"
                  htmlFor={`amount-${ls.id}`}
                >
                  Amount
                </label>
                <input
                  id={`amount-${ls.id}`}
                  className="input"
                  type="number"
                  step={100}
                  value={ls.amount}
                  onChange={(e) =>
                    updateLumpSum(ls.id!, { amount: Number(e.target.value) })
                  }
                />
              </div>
              <button
                className="btn-ghost"
                type="button"
                onClick={() => removeLumpSum(ls.id!)}
                aria-label="Remove lump sum"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
