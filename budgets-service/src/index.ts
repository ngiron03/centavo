import express, { type NextFunction, type Request, type Response } from "express";
import { budgetsRouter } from "./routes/budgets.js";
import { logger } from "./lib/logger.js";

const app = express();
const port = Number(process.env.PORT) || 3003;

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", service: "budgets-service" });
});

app.use("/budgets", budgetsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : "Error interno del servidor.";
  logger.error("Error no controlado en solicitud HTTP", { error: message });
  const status = (err as { status?: number })?.status === 400 ? 400 : 500;
  res.status(status).json({ error: status === 400 ? "JSON inválido." : "Error interno del servidor." });
});

app.listen(port, () => {
  logger.info("budgets-service iniciado", { port, env: process.env.NODE_ENV ?? "development" });
});
