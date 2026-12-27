import type { AlertType } from "../store/alerts.js";

export interface TransactionEvent {
  transactionId?: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
}

interface BudgetRecord {
  id: string;
  category: string;
  limitAmount: number;
  period: string;
}

interface TransactionRecord {
  id: string;
  amount: number;
  category: string;
  date: string;
}

export interface EvaluationResult {
  category: string;
  period: string;
  budgetFound: boolean;
  budgetId?: string;
  limitAmount?: number;
  spentAmount?: number;
  usagePercent?: number;
  thresholdPercent: number;
  alertType: AlertType | null;
  message?: string;
}

export class UpstreamServiceError extends Error {
  constructor(
    public readonly service: string,
    message: string,
  ) {
    super(message);
    this.name = "UpstreamServiceError";
  }
}

const DEFAULT_BUDGETS_URL = "http://localhost:3003";
const DEFAULT_TRANSACTIONS_URL = "http://localhost:3002";
const DEFAULT_THRESHOLD_PERCENT = 80;

function getConfig() {
  const budgetsUrl = (process.env.BUDGETS_SERVICE_URL || DEFAULT_BUDGETS_URL).replace(/\/+$/, "");
  const transactionsUrl = (process.env.TRANSACTIONS_SERVICE_URL || DEFAULT_TRANSACTIONS_URL).replace(/\/+$/, "");
  const rawThreshold = Number(process.env.ALERT_THRESHOLD_PERCENT);
  const thresholdPercent =
    Number.isFinite(rawThreshold) && rawThreshold > 0 && rawThreshold <= 100
      ? rawThreshold
      : DEFAULT_THRESHOLD_PERCENT;
  return { budgetsUrl, transactionsUrl, thresholdPercent };
}

function getMonthBounds(period: string): { from: string; to: string } {
  const [yearStr, monthStr] = period.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    from: `${period}-01`,
    to: `${period}-${String(lastDay).padStart(2, "0")}`,
  };
}

async function fetchJson<T>(service: string, url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch (err) {
    const detail = err instanceof Error ? err.message : "error de conexión";
    throw new UpstreamServiceError(service, `No se pudo conectar con ${service}: ${detail}`);
  }
  if (!response.ok) {
    throw new UpstreamServiceError(service, `${service} respondió con estado HTTP ${response.status}.`);
  }
  return (await response.json()) as T;
}

export async function evaluateTransactionAgainstBudget(event: TransactionEvent): Promise<EvaluationResult> {
  const { budgetsUrl, transactionsUrl, thresholdPercent } = getConfig();
  const period = event.date.slice(0, 7);

  const budgetsQuery = new URLSearchParams({ category: event.category, period });
  const budgetsData = await fetchJson<{ items: BudgetRecord[] }>(
    "budgets-service",
    `${budgetsUrl}/budgets?${budgetsQuery.toString()}`,
  );

  const budget = budgetsData.items.find((b) => b.category === event.category && b.period === period);
  if (!budget) {
    return {
      category: event.category,
      period,
      budgetFound: false,
      thresholdPercent,
      alertType: null,
    };
  }

  const { from, to } = getMonthBounds(period);
  const txQuery = new URLSearchParams({ category: event.category, from, to });
  const txData = await fetchJson<{ items: TransactionRecord[] }>(
    "transactions-service",
    `${transactionsUrl}/transactions?${txQuery.toString()}`,
  );

  const existingTotal = txData.items.reduce((sum, tx) => sum + tx.amount, 0);
  const alreadyIncluded =
    event.transactionId !== undefined && txData.items.some((tx) => tx.id === event.transactionId);
  const spentAmount = Number((existingTotal + (alreadyIncluded ? 0 : event.amount)).toFixed(2));
  const usagePercent = Number(((spentAmount / budget.limitAmount) * 100).toFixed(2));

  let alertType: AlertType | null = null;
  let message: string | undefined;

  if (spentAmount > budget.limitAmount) {
    alertType = "overspent";
    message = `Sobregasto en "${event.category}" (${period}): ${spentAmount} de ${budget.limitAmount} (${usagePercent}%).`;
  } else if (usagePercent >= thresholdPercent) {
    alertType = "threshold_warning";
    message = `Alerta de umbral en "${event.category}" (${period}): ${spentAmount} de ${budget.limitAmount} (${usagePercent}%).`;
  }

  return {
    category: event.category,
    period,
    budgetFound: true,
    budgetId: budget.id,
    limitAmount: budget.limitAmount,
    spentAmount,
    usagePercent,
    thresholdPercent,
    alertType,
    message,
  };
}
