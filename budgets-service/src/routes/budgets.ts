import { Router, type Request, type Response } from "express";
import { createBudget, findBudgetByCategoryAndPeriod, listBudgets } from "../store/budgets.js";

export const budgetsRouter = Router();

const PERIOD_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function isValidPeriod(value: string): boolean {
  return PERIOD_REGEX.test(value);
}

function parseNewBudget(body: unknown): { category: string; limitAmount: number; period: string } | string {
  if (!body || typeof body !== "object") return "Cuerpo de solicitud inválido.";
  const { category, limitAmount, period } = body as Record<string, unknown>;

  if (typeof category !== "string" || category.trim().length === 0) {
    return "`category` es obligatoria.";
  }
  if (typeof limitAmount !== "number" || !Number.isFinite(limitAmount) || limitAmount <= 0) {
    return "`limitAmount` debe ser un número mayor que 0.";
  }
  if (typeof period !== "string" || !isValidPeriod(period)) {
    return "`period` debe tener formato YYYY-MM válido.";
  }
  return { category: category.trim().toLowerCase(), limitAmount, period };
}

budgetsRouter.post("/", (req: Request, res: Response) => {
  const parsed = parseNewBudget(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  if (findBudgetByCategoryAndPeriod(parsed.category, parsed.period)) {
    res.status(409).json({ error: "Ya existe un presupuesto para esa categoría y periodo." });
    return;
  }
  res.status(201).json(createBudget(parsed));
});

budgetsRouter.get("/", (req: Request, res: Response) => {
  const { category, period } = req.query;
  if (period !== undefined && (typeof period !== "string" || !isValidPeriod(period))) {
    res.status(400).json({ error: "`period` debe tener formato YYYY-MM válido." });
    return;
  }
  const items = listBudgets({
    category: typeof category === "string" ? category.trim().toLowerCase() : undefined,
    period: period as string | undefined,
  });
  res.status(200).json({ items, total: items.length });
});
