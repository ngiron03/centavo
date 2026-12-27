import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { logger } from "./logger.js";

/**
 * Módulo central único para emisión, verificación y revocación de sesiones.
 * Según Agents.md, toda validación de sesión del servicio debe pasar por aquí.
 */

export interface SessionClaims {
  sub: string;
  email: string;
  jti: string;
  iat: number;
  exp: number;
}

export interface IssuedSession {
  token: string;
  expiresAt: string;
  claims: SessionClaims;
}

export interface AuthenticatedRequest extends Request {
  session?: SessionClaims;
  sessionToken?: string;
}

const DEFAULT_TTL_SECONDS = 3600;
const revokedTokenIds = new Set<string>();

function resolveSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set and at least 32 characters long in production.");
  }

  if (!resolveSessionSecret.devFallback) {
    resolveSessionSecret.devFallback = randomBytes(32).toString("hex");
    logger.warn("SESSION_SECRET no configurado; usando clave temporal de desarrollo en memoria.");
  }

  return resolveSessionSecret.devFallback;
}
resolveSessionSecret.devFallback = "";

function resolveTtlSeconds(): number {
  const raw = Number(process.env.SESSION_TTL_SECONDS);
  if (Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw);
  }
  return DEFAULT_TTL_SECONDS;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function issueSession(user: { id: string; email: string }): IssuedSession {
  const secret = resolveSessionSecret();
  const nowSeconds = Math.floor(Date.now() / 1000);
  const ttlSeconds = resolveTtlSeconds();

  const claims: SessionClaims = {
    sub: user.id,
    email: user.email,
    jti: randomUUID(),
    iat: nowSeconds,
    exp: nowSeconds + ttlSeconds,
  };

  const headerPart = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadPart = base64UrlEncode(JSON.stringify(claims));
  const signaturePart = sign(`${headerPart}.${payloadPart}`, secret);

  return {
    token: `${headerPart}.${payloadPart}.${signaturePart}`,
    expiresAt: new Date(claims.exp * 1000).toISOString(),
    claims,
  };
}

export function extractBearerToken(authorizationHeader?: string): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token.trim();
}

export function validateSessionToken(token: string): SessionClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart || !signaturePart) {
    return null;
  }

  const secret = resolveSessionSecret();
  const expectedSignature = sign(`${headerPart}.${payloadPart}`, secret);

  const providedBuf = Buffer.from(signaturePart);
  const expectedBuf = Buffer.from(expectedSignature);
  if (providedBuf.length !== expectedBuf.length) {
    return null;
  }

  if (!timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  let claims: SessionClaims;
  try {
    claims = JSON.parse(base64UrlDecode(payloadPart)) as SessionClaims;
  } catch {
    return null;
  }

  if (
    typeof claims.sub !== "string" ||
    typeof claims.email !== "string" ||
    typeof claims.jti !== "string" ||
    typeof claims.exp !== "number"
  ) {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (claims.exp <= nowSeconds) {
    return null;
  }

  if (revokedTokenIds.has(claims.jti)) {
    return null;
  }

  return claims;
}

export function revokeSession(claims: SessionClaims): void {
  revokedTokenIds.add(claims.jti);
}

/**
 * Middleware central de autenticación para rutas protegidas.
 */
export function requireSession(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    logger.warn("Intento de acceso sin token de sesión", { path: req.path, method: req.method });
    res.status(401).json({ error: "Token de sesión requerido." });
    return;
  }

  const claims = validateSessionToken(token);
  if (!claims) {
    logger.warn("Intento de acceso con sesión inválida o expirada", {
      path: req.path,
      method: req.method,
    });
    res.status(401).json({ error: "Sesión inválida o expirada." });
    return;
  }

  req.session = claims;
  req.sessionToken = token;
  next();
}
