# FarmKit Livestock

A small, dependency-free JavaScript library for livestock-management software. It provides reusable calculations for weight records, feed expenses, shared group costs, care dates and realized margins.

FarmKit is intended for developers who need consistent, testable arithmetic in farm dashboards and recordkeeping tools. It does not contain a farm database, prescribe feeding or vaccination plans, or claim existing adoption. This is an initial release.

## Getting started

Requirements: Node.js 20 or newer. No runtime dependencies are required.

Clone or download this repository, then run:

```sh
npm test
npm run example
```

To use FarmKit in a JavaScript project from a local checkout, install it from the path to this directory:

```sh
npm install ../farmkit
```

```js
import { calculateGrowth, calculateFeedCost } from 'farmkit-livestock';

const growth = calculateGrowth({
  startWeightKg: 200,
  endWeightKg: 230,
  startDate: '2026-01-01',
  endDate: '2026-01-31'
});
console.log(growth.averageDailyGainKg); // 1

const feed = calculateFeedCost({
  headCount: 10,
  days: 5,
  items: [{ name: 'Example feed', kgPerHeadPerDay: 2, pricePerKg: 4 }]
});
console.log(feed.totalCost); // 400
```

TypeScript declarations are included. See `examples/cattle.mjs` for an end-to-end example using fictional records.

## API

| Function | Purpose |
| --- | --- |
| `calculateGrowth({startWeightKg, endWeightKg, startDate, endDate})` | Days elapsed, net weight change and average daily gain (ADG). Negative gain is preserved. |
| `calculateFeedCost({headCount, days, items})` | Quantity and cost of each feed item, group totals and costs per head and day. Each item has `name`, `kgPerHeadPerDay`, `pricePerKg`. |
| `createCareSchedule({startDate, events})` | Sorted calendar dates from user-provided `{name, offsetDays}` events. The library does not recommend event timing. |
| `allocateGroupCost({totalCost, headCount})` | Equal arithmetic allocation of a recorded group expense; only appropriate when equal sharing matches the chosen rule. |
| `calculateMargin({revenue, expenses})` | Sum expenses, revenue less expenses, and margin as a percentage of revenue (`null` when revenue is zero). |

### Calculation conventions

- Weights are in kilograms. Dates are ISO calendar strings (`YYYY-MM-DD`); elapsed days are calculated in UTC to avoid daylight-saving shifts.
- Feed cost calculations assume the same number of animals and per-head ration throughout the specified period. Split the calculation when the herd size, feed rate or price changes.
- All monetary inputs must use the same currency and unit. Results are JavaScript numbers, not currency-rounded ledger entries. Applications should apply their own accounting, fractional allocation and rounding policies.
- Example data is fictional and does not represent recommended rations, dosing, treatment schedules or market prices. Consult your own farm records and veterinary guidance for operational decisions.
- Invalid dates, negative quantities, missing names and invalid counts are rejected. See the test suite for examples.

## Development

```sh
npm test
npm run example
```

Tests use the built-in Node.js test runner. Contributions are welcome: please include an example or test for any new behavior, preserve explicit units and avoid committing confidential farm data. No framework or backend is required.

## Roadmap

Potential improvements include dated head-count and price histories, weighted expense allocation, and CSV interoperability. These are ideas, not implemented features.

## License

MIT. See [LICENSE](LICENSE).
