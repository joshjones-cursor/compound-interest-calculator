# Compound Interest Calculator — Product Requirements Document

| Field        | Value                                                |
| ------------ | ---------------------------------------------------- |
| Project name | Compound Interest Calculator                         |
| Owner        | Josh Jones                                           |
| Status       | Draft                                                |
| Version      | 0.1                                                  |
| Last updated | 2026-05-27                                           |
| Repository   | github.com/<owner>/compound-interest-calculator (public) |

---

## 1. Summary

A small, ad-free, single-page web app that lets a user model how a balance grows
over time under compound interest, with the ability to scenario-test one-off
**lump-sum contributions or withdrawals** at specific years. All key variables
are adjustable in real time, results render as a chart plus a year-by-year
table, and the full scenario is encoded in the URL so it can be shared without
any backend.

## 2. Background & Motivation

Most online compound-interest calculators are noisy, ad-heavy, and don't let
you stack ad-hoc lump sums at arbitrary years (e.g. "what if I drop a $10k
bonus into this account at year 5 and pull $20k out at year 12?"). The goal is
a focused, fast, dependency-light tool we can host as a static page and link to
from anywhere.

## 3. Goals

- Compute compound growth from a starting balance over N years at a given
  annual rate.
- Support three compounding frequencies: annual, monthly, daily.
- Allow ad-hoc **lump-sum contributions or withdrawals** at any chosen year
  within the time range (negative amount = withdrawal).
- Optional recurring contribution per compounding period.
- Real-time line/area chart and year-by-year breakdown table.
- Fully static, public, and shareable via a query-string-encoded URL.

## 4. Non-Goals

- Authentication, accounts, or server-side persistence.
- Tax modeling, inflation adjustments (deferred to v2).
- Multi-currency FX conversion.
- Pulling live market data — explicitly out of scope. Any data that would
  normally come from an external API is **stubbed locally** (see §8).

## 5. Users & Use Cases

Primary user: a personal-finance hobbyist exploring "what-if" scenarios.

Representative scenarios:

1. **Baseline projection** — "$10,000 at 7% for 30 years, compounded monthly."
2. **Bonus injection** — same as above, plus a $5,000 lump sum in year 5.
3. **Mid-life withdrawal** — model a $25,000 withdrawal in year 15 while
   recurring contributions continue.
4. **Shareable scenario** — copy the URL and paste it to a friend; they see
   the identical scenario without any sign-in.

## 6. Functional Requirements

### 6.1 Inputs

| Input                | Type    | Default  | Notes                                  |
| -------------------- | ------- | -------- | -------------------------------------- |
| Starting balance     | number  | 10,000   | USD, ≥ 0                               |
| Time range (years)   | integer | 30       | 1–60                                   |
| Annual interest rate | percent | 7.0      | −20% to +30%                           |
| Compounding          | enum    | monthly  | `annual` \| `monthly` \| `daily`       |
| Recurring contribution | number | 0       | Per compounding period, optional       |
| Lump sums            | list    | []       | Each row `{ year: int, amount: number }`; negative = withdrawal |

### 6.2 Outputs

- **Summary cards**: final balance, total contributions, total interest earned.
- **Growth chart**: balance over time (area chart) with markers at lump-sum
  years.
- **Year-by-year table**: year, starting balance, contributions that year,
  interest that year, ending balance.

### 6.3 Interactions

- All inputs update results live (debounced for typing).
- Lump-sum editor supports add / remove / edit row, with inline validation.
- "Reset to defaults" button.
- "Copy share link" button (writes current state to `?...` and copies it).
- Preset scenarios dropdown (see §8) populates the form.

## 7. Non-Functional Requirements

- **Stack**: React 18 + Vite + TypeScript + Tailwind + Recharts + Vitest.
- **Size**: target < 200 KB JS gzipped.
- **Performance**: recompute under 16 ms for a 60-year monthly projection.
- **Accessibility**: every input has a `<label>`; full keyboard navigation;
  WCAG AA contrast.
- **Responsive**: usable on mobile (single column) and desktop (two-column
  layout).
- **No network calls at runtime.**

## 8. Stubbed Data (no external APIs)

Anything that would normally be fetched from an API is instead a local TS
constant. For v1 that means:

- `src/data/presets.ts` — a handful of **preset scenarios** (e.g.
  "HYSA 4%", "Index fund 7%", "Conservative 5%") with sensible defaults.
- `src/data/currencies.ts` — a small, hard-coded list of currency symbols.

No fetches, no `.env` files, no API keys.

## 9. Architecture

```text
src/
  lib/finance.ts        # pure projectBalance(inputs) -> YearPoint[]
  hooks/useCalculator.ts# inputs <-> URL query state; runs projectBalance
  components/           # presentational UI only
  data/                 # stubbed presets & currencies
```

The core simulator is a pure function so it is trivially testable and could be
extracted into a CLI or worker later.

## 10. Milestones

| Milestone | Scope                                                      |
| --------- | ---------------------------------------------------------- |
| M1        | PRD, scaffold, math library with unit tests                |
| M2        | Inputs panel + summary cards + chart + table wired up      |
| M3        | Lump-sum editor + URL share state + preset scenarios       |
| M4        | Polish, README, GitHub Pages deployment                    |

## 11. Open Questions / Future Work

- Inflation toggle (present-value view).
- CSV export of the year-by-year table.
- Dark mode (mostly free via Tailwind).
- Monte Carlo simulation with a stubbed return-distribution.
- LocalStorage-backed "saved scenarios" gallery.

## 12. Success Criteria

- A first-time visitor can land on the page and produce a valid 30-year
  projection in under 10 seconds without reading docs.
- The URL-encoded scenario round-trips: copying the URL and opening it in a
  new tab reproduces the exact same chart and table.
- All unit tests in `src/lib/finance.test.ts` pass in CI.
