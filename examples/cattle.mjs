import { calculateGrowth, calculateFeedCost, createCareSchedule, allocateGroupCost, calculateMargin } from '../src/index.js';

// Entirely illustrative data and prices, not recommendations.
const growth = calculateGrowth({ startWeightKg: 200, endWeightKg: 230, startDate: '2026-01-01', endDate: '2026-01-31' });
const feed = calculateFeedCost({ headCount: 10, days: 30, items: [{ name: 'Example feed', kgPerHeadPerDay: 3, pricePerKg: 12 }] });
const events = createCareSchedule({ startDate: '2026-01-01', events: [{ name: 'Record weight', offsetDays: 30 }] });
const shared = allocateGroupCost({ totalCost: 1200, headCount: 10 });
// Illustrative per-animal margin, including purchase price and its allocated costs.
const marginPerHead = calculateMargin({ revenue: 24000, expenses: [18000, feed.costPerHead, shared.costPerHead] });
console.log(JSON.stringify({ growth, feed, events, shared, marginPerHead }, null, 2));
