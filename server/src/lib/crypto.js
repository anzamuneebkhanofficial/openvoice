import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt);
const SCRYPT_KEYLEN = 64;

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, salt, SCRYPT_KEYLEN);
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = await scryptAsync(password, salt, SCRYPT_KEYLEN);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

// Real randomly salted scrypt hash generated once at startup.
// Used only when a username does not exist during login so response time
// matches a real account check (prevents username enumeration timing leaks).
const DUMMY_SALT = crypto.randomBytes(16).toString("hex");
const DUMMY_DERIVED = crypto
  .scryptSync(crypto.randomBytes(32).toString("hex"), DUMMY_SALT, SCRYPT_KEYLEN)
  .toString("hex");
export const DUMMY_PASSWORD_HASH = `${DUMMY_SALT}:${DUMMY_DERIVED}`;

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

const RECOVERY_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRecoveryCode() {
  const group = () =>
    Array.from(
      { length: 4 },
      () => RECOVERY_CHARS[crypto.randomInt(0, RECOVERY_CHARS.length)]
    ).join("");
  return `OV-${group()}-${group()}-${group()}`;
}

export function hashRecoveryCode(code) {
  const normalized = String(code).trim().toUpperCase();
  return crypto.createHash("sha256").update(normalized).digest("hex");
}
