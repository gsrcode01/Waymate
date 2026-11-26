import type { RequestHandler } from "express";
import type { AppConfig } from "../../config.js";
import type { AccountStore, AccountUser } from "./account.store.js";
import { hashOpaqueToken, readCookie, sessionCookieName } from "./auth.security.js";

export function requireTrustedOrigin(config: AppConfig): RequestHandler {
  const origins = new Set(config.webOrigins);
  return (request, response, next) => {
    const origin = request.get("origin");
    if (!origin || !origins.has(origin)) {
      response.status(403).json({ error: { code: "UNTRUSTED_ORIGIN", message: "This request origin is not allowed." } });
      return;
    }
    next();
  };
}

export function requireAccount(store: AccountStore, config: AppConfig): RequestHandler {
  return async (request, response, next) => {
    try {
      const token = readCookie(request.get("cookie"), sessionCookieName);
      if (!token) {
        response.status(401).json({ error: { code: "AUTHENTICATION_REQUIRED", message: "Sign in to continue." } });
        return;
      }

      const session = await store.findSession(hashOpaqueToken(token, config.authSessionSecret));
      const user = session ? await store.findUserById(session.userId) : null;
      if (!user || user.status !== "active") {
        response.status(401).json({ error: { code: "AUTHENTICATION_REQUIRED", message: "Sign in to continue." } });
        return;
      }

      response.locals.accountUser = user satisfies AccountUser;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function getAuthenticatedUser(response: { locals: Record<string, unknown> }) {
  return response.locals.accountUser as AccountUser;
}
