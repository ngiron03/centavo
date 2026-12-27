import { Router, type Request, type Response } from "express";
import {
  evaluateTransactionAgainstBudget,
  type TransactionEvent,
  UpstreamServiceError,
} from "../lib/budgetEvaluator.js";
import { logger } from "../lib/logger.js";
import { type AlertType, createAlert, listAlerts, markAlertAsRead } from "../store/alerts.js";

export const notificationsRouter = Router();

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PERIOD_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const VALID_ALERT_TYPES = new Set<AlertType>(["threshold_warning", "overspent"]);

function isValidDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

function parseTransactionEvent(body: unknown): TransactionEvent | string {
  if (!body || typeof body !== "object") return "Cuerpo de solicitud inválido.";
  const { transactionId, amount, category, date } = body as Record<string, unknown>;

  if (transactionId !== undefined && (typeof transactionId !== "string" || transactionId.trim().length === 0)) {
    return "`transactionId` debe ser un string no vacío.";
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "`amount` debe ser un número mayor que 0.";
  }
  if (typeof category !== "string" || category.trim().length === 0) {
    return "`category` es obligatoria.";
  }
  if (typeof date !== "string" || !isValidDate(date)) {
    return "`date` debe tener formato YYYY-MM-DD válido.";
  }

  return {
    ...(typeof transactionId === "string" ? { transactionId: transactionId.trim() } : {}),
    amount,
    category: category.trim().toLowerCase(),
    date,
  };
}

notificationsRouter.post("/events/transaction", async (req: Request, res: Response) => {
  const parsed = parseTransactionEvent(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }

  try {
    const evaluation = await evaluateTransactionAgainstBudget(parsed);

    if (evaluation.alertType && evaluation.budgetId && evaluation.limitAmount !== undefined && evaluation.spentAmount !== undefined && evaluation.usagePercent !== undefined && evaluation.message) {
      const alert = createAlert({
        transactionId: parsed.transactionId,
        category: evaluation.category,
        period: evaluation.period,
        budgetId: evaluation.budgetId,
        limitAmount: evaluation.limitAmount,
        spentAmount: evaluation.spentAmount,
        usagePercent: evaluation.usagePercent,
        type: evaluation.alertType,
        message: evaluation.message,
      });

      logger.info("Alerta generada por evento de transacción", {
        alertId: alert.id,
        type: alert.type,
        category: alert.category,
        period: alert.period,
        usagePercent: alert.usagePercent,
      });

      res.status(201).json({ alertCreated: true, alert, evaluation });
      return;
    }

    res.status(200).json({ alertCreated: false, alert: null, evaluation });
  } catch (err) {
    if (err instanceof UpstreamServiceError) {
      logger.warn("Error consultando servicio externo", { service: err.service, error: err.message });
      res.status(502).json({ error: err.message });
      return;
    }
    throw err;
  }
});

notificationsRouter.get("/alerts", (req: Request, res: Response) => {
  const { category, period, type, read } = req.query;

  if (period !== undefined && (typeof period !== "string" || !PERIOD_REGEX.test(period))) {
    res.status(400).json({ error: "`period` debe tener formato YYYY-MM válido." });
    return;
  }
  if (type !== undefined && (typeof type !== "string" || !VALID_ALERT_TYPES.has(type as AlertType))) {
    res.status(400).json({ error: "`type` debe ser `threshold_warning` o `overspent`." });
    return;
  }
  if (read !== undefined && read !== "true" && read !== "false") {
    res.status(400).json({ error: "`read` debe ser `true` o `false`." });
    return;
  }

  const items = listAlerts({
    category: typeof category === "string" ? category.trim().toLowerCase() : undefined,
    period: period as string | undefined,
    type: type as AlertType | undefined,
    read: read === undefined ? undefined : read === "true",
  });
  res.status(200).json({ items, total: items.length });
});

notificationsRouter.patch("/alerts/:id/read", (req: Request, res: Response) => {
  const updated = markAlertAsRead(req.params.id);
  if (!updated) {
    res.status(404).json({ error: "Alerta no encontrada." });
    return;
  }
  res.status(200).json(updated);
});
