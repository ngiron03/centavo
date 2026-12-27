import { randomUUID } from "node:crypto";

export type AlertType = "threshold_warning" | "overspent";

export interface Alert {
  id: string;
  transactionId?: string;
  category: string;
  period: string; // YYYY-MM
  budgetId: string;
  limitAmount: number;
  spentAmount: number;
  usagePercent: number;
  type: AlertType;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NewAlert {
  transactionId?: string;
  category: string;
  period: string;
  budgetId: string;
  limitAmount: number;
  spentAmount: number;
  usagePercent: number;
  type: AlertType;
  message: string;
}

export interface AlertFilter {
  category?: string;
  period?: string;
  type?: AlertType;
  read?: boolean;
}

const alerts: Alert[] = [];

export function createAlert(input: NewAlert): Alert {
  const alert: Alert = {
    id: randomUUID(),
    ...input,
    read: false,
    createdAt: new Date().toISOString(),
  };
  alerts.push(alert);
  return alert;
}

export function listAlerts(filter: AlertFilter = {}): Alert[] {
  return alerts
    .filter((a) => !filter.category || a.category === filter.category)
    .filter((a) => !filter.period || a.period === filter.period)
    .filter((a) => !filter.type || a.type === filter.type)
    .filter((a) => filter.read === undefined || a.read === filter.read)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function markAlertAsRead(id: string): Alert | undefined {
  const alert = alerts.find((a) => a.id === id);
  if (!alert) return undefined;
  alert.read = true;
  return alert;
}
