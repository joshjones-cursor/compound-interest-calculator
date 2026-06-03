# Compound Interest Calculator

A small, ad-free compound interest calculator. Adjust the inputs, drop in
lump-sum contributions or withdrawals at specific years, and watch the chart
and year-by-year table update in real time. The scenario is encoded in the URL
so you can share it without any backend.

See [prd.md](./prd.md) for the full product spec.

## Features

- Adjustable starting balance, time range (years), annual rate, and compounding
  frequency (annual, monthly, daily).
- Optional recurring contribution per compounding period.
- Ad-hoc **lump-sum contributions or withdrawals** at any chosen year.
- Optional compare mode for entering a second scenario and seeing deltas.
- Live area chart of balance over time with markers at lump-sum years.
- Year-by-year breakdown table (year, contributions, interest, balance).
- Stubbed preset scenarios (HYSA 4%, Index fund 7%, etc.).
- Shareable URL state — copy the link, send it, get the same scenario back.
- 100% static. No backend. No external API calls.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

## Tests

```bash
npm test
```

The interesting math lives in [`src/lib/finance.ts`](./src/lib/finance.ts) and
is covered by [`src/lib/finance.test.ts`](./src/lib/finance.test.ts).

## Build & deploy

```bash
npm run build      # outputs ./dist
npm run preview    # serve ./dist locally
```

CI is configured in `.github/workflows/deploy.yml` to publish `dist/` to
GitHub Pages on every push to `main`.

## License

MIT — see [LICENSE](./LICENSE).
