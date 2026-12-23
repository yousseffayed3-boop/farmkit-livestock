export interface GrowthInput {
  startWeightKg: number;
  endWeightKg: number;
  startDate: string;
  endDate: string;
}
export interface GrowthResult {
  days: number;
  weightChangeKg: number;
  averageDailyGainKg: number;
}
export function calculateGrowth(input: GrowthInput): GrowthResult;

export interface FeedItem {
  name: string;
  kgPerHeadPerDay: number;
  pricePerKg: number;
}
export interface FeedCostInput {
  headCount: number;
  days: number;
  items: FeedItem[];
}
export interface FeedCostResult {
  breakdown: { name: string; quantityKg: number; cost: number }[];
  totalQuantityKg: number;
  totalCost: number;
  costPerHead: number;
  costPerHeadPerDay: number;
}
export function calculateFeedCost(input: FeedCostInput): FeedCostResult;

export interface CareEvent {
  name: string;
  offsetDays: number;
}
export function createCareSchedule(input: { startDate: string; events: CareEvent[] }): (CareEvent & { dueDate: string })[];
export function allocateGroupCost(input: { totalCost: number; headCount: number }): { totalCost: number; headCount: number; costPerHead: number };
export function calculateMargin(input: { revenue: number; expenses: number[] }): { revenue: number; totalExpenses: number; netMargin: number; marginPercent: number | null };
