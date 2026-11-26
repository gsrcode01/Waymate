import { Router } from "express";

export function createHealthRouter(checkReady: () => Promise<void>) {
  const healthRouter = Router();

  healthRouter.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  healthRouter.get("/ready", async (_request, response) => {
    try {
      await checkReady();
      response.json({ status: "ready", checks: { accountStore: "ready" } });
    } catch {
      response.status(503).json({ status: "not_ready", checks: { accountStore: "unavailable" } });
    }
  });

  return healthRouter;
}
