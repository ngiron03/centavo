import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const SALT_LENGTH_BYTES = 16;
const KEY_LENGTH_BYTES = 64;
const ALGORITHM_TAG = "scrypt";

/**
 * Genera un hash seguro de contraseña usando scrypt (nativo de node:crypto)
 * con salt aleatorio de 16 bytes por usuario.
 *
 * Formato almacenado: `scrypt:<salt_hex>:<derived_key_hex>`
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH_BYTES).toString("hex");
  const derivedKey = (await scrypt(plainPassword, salt, KEY_LENGTH_BYTES)) as Buffer;
  return `${ALGORITHM_TAG}:${salt}:${derivedKey.toString("hex")}`;
}

/**
 * Verifica una contraseña en texto plano contra un hash almacenado
 * utilizando comparación en tiempo constante (`timingSafeEqual`).
 */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 3) {
    return false;
  }

  const [algorithm, salt, keyHex] = parts;
  if (algorithm !== ALGORITHM_TAG || !salt || !keyHex) {
    return false;
  }

  const storedKey = Buffer.from(keyHex, "hex");
  if (storedKey.length !== KEY_LENGTH_BYTES) {
    return false;
  }

  const derivedKey = (await scrypt(plainPassword, salt, KEY_LENGTH_BYTES)) as Buffer;
  if (derivedKey.length !== storedKey.length) {
    return false;
  }

  return timingSafeEqual(derivedKey, storedKey);
}
