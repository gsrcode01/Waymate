import { randomUUID } from "node:crypto";
import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import type { AppConfig } from "./config.js";
import type { AccountStore } from "./modules/accounts/account.store.js";
import { createAccountRouter } from "./modules/accounts/account.routes.js";
import { createHealthRouter } from "./modules/health/health.routes.js";
import { createTripRouter } from "./modules/trips/trip.routes.js";

export function createApp(config: AppConfig, store: AccountStore) {
  const app = express();
  app.disable("x-powered-by");

  const allowedOrigins = new Set(config.webOrigins);

  const cors: RequestHandler = (request, response, next) => {
    const origin = request.get("origin");

    if (origin && allowedOrigins.has(origin)) {
      response.setHeader("Access-Control-Allow-Origin", origin);
      response.setHeader("Vary", "Origin");
      response.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
      response.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Request-Id");
      response.setHeader("Access-Control-Allow-Credentials", "true");
    }

    if (request.method === "OPTIONS") {
      response.sendStatus(origin && !allowedOrigins.has(origin) ? 403 : 204);
      return;
    }

    next();
  };

  const requestContext: RequestHandler = (request, response, next) => {
    const requestId = randomUUID();
    const startedAt = Date.now();
    response.setHeader("X-Request-Id", requestId);

    response.on("finish", () => {
      const route = request.route?.path;
      console.log(JSON.stringify({
        level: "info",
        event: "http_request",
        requestId,
        method: request.method,
        route: route ? `${request.baseUrl}${route}` : "unmatched",
        statusCode: response.statusCode,
        durationMs: Date.now() - startedAt
      }));
    });

    next();
  };

  app.use(cors);
  app.use(requestContext);
  app.use(express.json({ limit: "32kb" }));
  app.use("/api/v1", createHealthRouter(() => store.checkReady()));
  app.use("/api/v1", createAccountRouter(store, config));
  app.use("/api/v1", createTripRouter(store, config));

  app.use((_request, response) => {
    response.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "The requested resource was not found.",
        requestId: response.getHeader("X-Request-Id")
      }
    });
  });

  const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    const status = typeof error === "object" && error !== null && "status" in error
      ? Number(error.status)
      : 500;
    const isClientError = status >= 400 && status < 500;
    const requestId = response.getHeader("X-Request-Id");

    if (status >= 500 || !isClientError) {
      console.error(JSON.stringify({ level: "error", event: "http_error", statusCode: 500, requestId }));
    }

    response.status(isClientError ? status : 500).json({
      error: {
        code: isClientError ? "INVALID_REQUEST" : "INTERNAL_ERROR",
        message: isClientError ? "The request could not be processed." : "An unexpected error occurred.",
        requestId
      }
    });
  };

  app.use(errorHandler);
  return app;
}
