import { randomBytes } from "node:crypto";

export type AppConfig = {
  nodeEnv: "development" | "test" | "production";
  port: number;
  webOrigins: string[];
  mongodbUri?: string;
  mongodbDatabase: string;
  authSessionSecret: string;
};

function parsePort(value: string | undefined): number {
  if (value === undefined || value.trim() === "") return 4000;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  return port;
}

function parseOrigins(value: string | undefined): string[] {
  const entries = (value ?? "http://localhost:3000")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  return [...new Set(entries.map((entry) => {
    let url: URL;
    try {
      url = new URL(entry);
    } catch {
      throw new Error(`WEB_ORIGIN contains an invalid origin: ${entry}`);
    }

    if (!(["http:", "https:"].includes(url.protocol)) || url.origin !== entry) {
      throw new Error(`WEB_ORIGIN entries must be HTTP(S) origins without a path: ${entry}`);
    }

    return url.origin;
  }))];
}

export function loadConfig(environment: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = environment.NODE_ENV ?? "development";
  if (!["development", "test", "production"].includes(nodeEnv)) {
    throw new Error("NODE_ENV must be development, test, or production.");
  }

  const mongodbUri = environment.MONGODB_URI?.trim() || undefined;
  const webOrigins = parseOrigins(environment.WEB_ORIGIN);
  if (nodeEnv === "production" && webOrigins.some((origin) => !origin.startsWith("https://"))) {
    throw new Error("WEB_ORIGIN entries must use HTTPS in production.");
  }
  if (nodeEnv === "production" && !mongodbUri) {
    throw new Error("MONGODB_URI is required in production.");
  }

  const configuredSessionSecret = environment.AUTH_SESSION_SECRET?.trim() || undefined;
  if (nodeEnv === "production" && (!configuredSessionSecret || configuredSessionSecret.length < 32)) {
    throw new Error("AUTH_SESSION_SECRET must contain at least 32 characters in production.");
  }

  return {
    nodeEnv: nodeEnv as AppConfig["nodeEnv"],
    port: parsePort(environment.PORT),
    webOrigins,
    mongodbUri,
    mongodbDatabase: environment.MONGODB_DATABASE?.trim() || "waymate",
    authSessionSecret: configuredSessionSecret ?? randomBytes(32).toString("base64url")
  };
}
