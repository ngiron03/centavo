import { Router, type Response } from "express";
import { logger } from "../security/logger.js";
import { hashPassword, verifyPassword } from "../security/password.js";
import {
  issueSession,
  requireSession,
  revokeSession,
  type AuthenticatedRequest,
} from "../security/session.js";
import { createUser, findUserByEmail, toPublicUser } from "../store/users.js";

export const authRouter = Router();

const MIN_PASSWORD_LENGTH = 8;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseCredentials(body: unknown): { email: string; password: string } | null {
  if (!body || typeof body !== "object") {
    return null;
  }

  const candidate = body as Record<string, unknown>;
  if (typeof candidate.email !== "string" || typeof candidate.password !== "string") {
    return null;
  }

  const email = candidate.email.trim().toLowerCase();
  const password = candidate.password;

  if (!EMAIL_REGEX.test(email) || password.length === 0) {
    return null;
  }

  return { email, password };
}

authRouter.post("/register", async (req, res: Response) => {
  const credentials = parseCredentials(req.body);
  if (!credentials) {
    res.status(400).json({ error: "Se requiere un email válido y una contraseña." });
    return;
  }

  if (credentials.password.length < MIN_PASSWORD_LENGTH) {
    res.status(400).json({
      error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    });
    return;
  }

  if (findUserByEmail(credentials.email)) {
    logger.warn("Registro rechazado: email ya existente", { email: credentials.email });
    res.status(409).json({ error: "Ya existe una cuenta registrada con ese email." });
    return;
  }

  const passwordHash = await hashPassword(credentials.password);
  const user = createUser(credentials.email, passwordHash);
  const session = issueSession({ id: user.id, email: user.email });

  logger.info("Usuario registrado", { userId: user.id });

  res.status(201).json({
    user: toPublicUser(user),
    token: session.token,
    expiresAt: session.expiresAt,
  });
});

authRouter.post("/login", async (req, res: Response) => {
  const credentials = parseCredentials(req.body);
  if (!credentials) {
    res.status(400).json({ error: "Se requiere un email válido y una contraseña." });
    return;
  }

  const user = findUserByEmail(credentials.email);
  if (!user) {
    logger.warn("Inicio de sesión fallido: usuario no encontrado", { email: credentials.email });
    res.status(401).json({ error: "Credenciales inválidas." });
    return;
  }

  const validPassword = await verifyPassword(credentials.password, user.passwordHash);
  if (!validPassword) {
    logger.warn("Inicio de sesión fallido: contraseña incorrecta", { userId: user.id });
    res.status(401).json({ error: "Credenciales inválidas." });
    return;
  }

  const session = issueSession({ id: user.id, email: user.email });
  logger.info("Inicio de sesión exitoso", { userId: user.id });

  res.status(200).json({
    user: toPublicUser(user),
    token: session.token,
    expiresAt: session.expiresAt,
  });
});

authRouter.get("/session", requireSession, (req: AuthenticatedRequest, res: Response) => {
  const session = req.session;
  if (!session) {
    res.status(401).json({ valid: false, error: "Sesión inválida o expirada." });
    return;
  }

  res.status(200).json({
    valid: true,
    user: {
      id: session.sub,
      email: session.email,
    },
    expiresAt: new Date(session.exp * 1000).toISOString(),
  });
});

authRouter.post("/logout", requireSession, (req: AuthenticatedRequest, res: Response) => {
  if (req.session) {
    revokeSession(req.session);
    logger.info("Sesión cerrada", { userId: req.session.sub });
  }

  res.status(204).send();
});
