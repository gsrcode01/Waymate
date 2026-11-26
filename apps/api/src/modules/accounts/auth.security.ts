import { createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import type { Response } from "express";
import { promisify } from "node:util";
import type { AppConfig } from "../../config.js";

const scryptAsync = promisify(scrypt);
export const sessionCookieName = "waymate_session";
export const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
export const otpLifetimeMs = 10 * 60 * 1000;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt, 64) as Buffer;
  return `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, encoded: string) {
  const [algorithm, saltText, hashText] = encoded.split("$");
  if (algorithm !== "scrypt" || !saltText || !hashText) return false;

  const expected = Buffer.from(hashText, "base64url");
  const actual = await scryptAsync(password, Buffer.from(saltText, "base64url"), expected.length) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function hashOpaqueToken(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createOtp() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function readCookie(header: string | undefined, name: string) {
  if (!header) return undefined;
  for (const entry of header.split(";")) {
    const separator = entry.indexOf("=");
    if (separator < 0 || entry.slice(0, separator).trim() !== name) continue;
    return entry.slice(separator + 1).trim();
  }
  return undefined;
}

export function setSessionCookie(response: Response, token: string, config: AppConfig) {
  const attributes = [
    `${sessionCookieName}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.floor(sessionLifetimeMs / 1000)}`
  ];
  if (config.nodeEnv === "production") attributes.push("Secure");
  response.append("Set-Cookie", attributes.join("; "));
}

export function clearSessionCookie(response: Response, config: AppConfig) {
  const attributes = [`${sessionCookieName}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (config.nodeEnv === "production") attributes.push("Secure");
  response.append("Set-Cookie", attributes.join("; "));
}

export function isLoopbackAddress(address: string | undefined) {
  return address === "127.0.0.1" || address === "::1" || address === "::ffff:127.0.0.1";
}
