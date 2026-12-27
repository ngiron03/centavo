import { randomUUID } from "node:crypto";

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  createdAt: string;
}

const usersByEmail = new Map<string, UserRecord>();

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export function findUserByEmail(email: string): UserRecord | undefined {
  return usersByEmail.get(normalizeEmail(email));
}

export function createUser(email: string, passwordHash: string): UserRecord {
  const normalizedEmail = normalizeEmail(email);
  const record: UserRecord = {
    id: randomUUID(),
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  usersByEmail.set(normalizedEmail, record);
  return record;
}
