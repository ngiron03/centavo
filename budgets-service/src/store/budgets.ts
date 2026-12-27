import { randomUUID } from "node:crypto";

export interface Budget {
  id: string;
  category: string;
  limitAmount: number;
  period: string; // YYYY-MM
  createdAt: string;
}

export interface NewBudget {
  category: string;
  limitAmount: number;
  period: string;
}

const budgets: Budget[] = [];

export function findBudgetByCategoryAndPeriod(category: string, period: string): Budget | undefined {
  return budgets.find((b) => b.category === category && b.period === period);
}

export function createBudget(input: NewBudget): Budget {
  const budget: Budget = { id: randomUUID(), ...input, createdAt: new Date().toISOString() };
  budgets.push(budget);
  return budget;
}

export function listBudgets(filter: { category?: string; period?: string } = {}): Budget[] {
  return budgets
    .filter((b) => !filter.category || b.category === filter.category)
    .filter((b) => !filter.period || b.period === filter.period)
    .sort((a, b) => b.period.localeCompare(a.period) || b.createdAt.localeCompare(a.createdAt));
}
