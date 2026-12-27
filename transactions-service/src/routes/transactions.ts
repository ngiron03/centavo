import { Router, type Request, type Response } from "express";
import { createTransaction, listTransactions } from "../store/transactions.js";

export const transactionsRouter = Router();

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

function parseNewTransaction(body: unknown): { amount: number; category: string; date: string } | string {
  if (!body || typeof body !== "object") return "Cuerpo de solicitud inválido.";
  const { amount, category, date } = body as Record<string, unknown>;

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "`amount` debe ser un número mayor que 0.";
  }
  if (typeof category !== "string" || category.trim().length === 0) {
    return "`category` es obligatoria.";
  }
  if (typeof date !== "string" || !isValidDate(date)) {
    return "`date` debe tener formato YYYY-MM-DD válido.";
  }
  return { amount, category: category.trim().toLowerCase(), date };
}

transactionsRouter.post("/", (req: Request, res: Response) => {
  const parsed = parseNewTransaction(req.body);
  if (typeof parsed === "string") {
    res.status(400).json({ error: parsed });
    return;
  }
  res.status(201).json(createTransaction(parsed));
});

transactionsRouter.get("/", (req: Request, res: Response) => {
  const { category, from, to } = req.query;
  for (const [name, v] of [["from", from], ["to", to]] as const) {
    if (v !== undefined && (typeof v !== "string" || !isValidDate(v))) {
      res.status(400).json({ error: `\`${name}\` debe tener formato YYYY-MM-DD válido.` });
      return;
    }
  }
  const items = listTransactions({
    category: typeof category === "string" ? category.trim().toLowerCase() : undefined,
    from: from as string | undefined,
    to: to as string | undefined,
  });
  res.status(200).json({ items, total: items.length });
});
