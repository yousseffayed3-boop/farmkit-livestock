const DAY_MS = 86_400_000;

function nonnegative(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number`);
  }
  return value;
}

function count(value, name, minimum = 0) {
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new RangeError(`${name} must be an integer >= ${minimum}`);
  }
  return value;
}

function dateOnly(value, name) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError(`${name} must be a YYYY-MM-DD date`);
  }
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
    throw new RangeError(`${name} is not a valid calendar date`);
  }
  return timestamp;
}

function addDays(timestamp, days) {
  const result = new Date(timestamp + days * DAY_MS);
  if (!Number.isFinite(result.getTime()) || result.getUTCFullYear() > 9999) {
    throw new RangeError('Resulting date is outside the supported calendar range');
  }
  return result.toISOString().slice(0, 10);
}

function finiteResult(value, name) {
  if (!Number.isFinite(value)) throw new RangeError(`${name} exceeds numeric range`);
  return value;
}

/** Calculate weight change and average daily gain between two weighings. */
export function calculateGrowth({ startWeightKg, endWeightKg, startDate, endDate }) {
  nonnegative(startWeightKg, 'startWeightKg');
  nonnegative(endWeightKg, 'endWeightKg');
  const days = (dateOnly(endDate, 'endDate') - dateOnly(startDate, 'startDate')) / DAY_MS;
  if (days <= 0) throw new RangeError('endDate must be after startDate');
  const weightChangeKg = endWeightKg - startWeightKg;
  return { days, weightChangeKg, averageDailyGainKg: weightChangeKg / days };
}

/** Calculate planned feed use and cost for a group. All prices must share a currency. */
export function calculateFeedCost({ headCount, days, items }) {
  count(headCount, 'headCount', 1);
  count(days, 'days', 1);
  if (!Array.isArray(items) || items.length === 0) throw new TypeError('items must be a non-empty array');
  const breakdown = items.map(({ name, kgPerHeadPerDay, pricePerKg }, index) => {
    if (typeof name !== 'string' || !name.trim()) throw new TypeError(`items[${index}].name must be non-empty`);
    nonnegative(kgPerHeadPerDay, `items[${index}].kgPerHeadPerDay`);
    nonnegative(pricePerKg, `items[${index}].pricePerKg`);
    const quantityKg = finiteResult(headCount * days * kgPerHeadPerDay, 'quantityKg');
    return { name, quantityKg, cost: finiteResult(quantityKg * pricePerKg, 'cost') };
  });
  const totalQuantityKg = finiteResult(breakdown.reduce((sum, item) => sum + item.quantityKg, 0), 'totalQuantityKg');
  const totalCost = finiteResult(breakdown.reduce((sum, item) => sum + item.cost, 0), 'totalCost');
  return { breakdown, totalQuantityKg, totalCost, costPerHead: totalCost / headCount, costPerHeadPerDay: totalCost / headCount / days };
}

/** Make a date schedule from user-supplied intervals; not a veterinary protocol. */
export function createCareSchedule({ startDate, events }) {
  const start = dateOnly(startDate, 'startDate');
  if (!Array.isArray(events)) throw new TypeError('events must be an array');
  return events.map(({ name, offsetDays }, index) => {
    if (typeof name !== 'string' || !name.trim()) throw new TypeError(`events[${index}].name must be non-empty`);
    count(offsetDays, `events[${index}].offsetDays`);
    return { name, offsetDays, dueDate: addDays(start, offsetDays) };
  }).sort((a, b) => a.offsetDays - b.offsetDays);
}

/** Allocate an actual group expense equally among animals. */
export function allocateGroupCost({ totalCost, headCount }) {
  nonnegative(totalCost, 'totalCost');
  count(headCount, 'headCount', 1);
  return { totalCost, headCount, costPerHead: totalCost / headCount };
}

/** Calculate realized margin from revenue and explicitly supplied expense categories. */
export function calculateMargin({ revenue, expenses }) {
  nonnegative(revenue, 'revenue');
  if (!Array.isArray(expenses)) throw new TypeError('expenses must be an array');
  const totalExpenses = finiteResult(expenses.reduce((sum, expense, index) =>
    sum + nonnegative(expense, `expenses[${index}]`), 0), 'totalExpenses');
  const netMargin = revenue - totalExpenses;
  return { revenue, totalExpenses, netMargin, marginPercent: revenue === 0 ? null : finiteResult(100 * (netMargin / revenue), 'marginPercent') };
}
