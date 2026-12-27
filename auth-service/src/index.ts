import express, { type NextFunction, type Request, type Response } from "express";
import { authRouter } from "./routes/auth.js";
import { logger } from "./security/logger.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", service: "auth-service" });
});

app.use("/auth", authRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : "Error interno del servidor.";
  logger.error("Error no controlado en solicitud HTTP", { error: message });
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(port, () => {
  logger.info("auth-service iniciado", { port, env: process.env.NODE_ENV ?? "development" });
});
