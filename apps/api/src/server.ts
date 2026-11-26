import "dotenv/config";
import { createServer, type Server } from "node:http";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import type { AccountStore } from "./modules/accounts/account.store.js";
import { createAccountStore } from "./modules/accounts/account-store.factory.js";

let server: Server | undefined;
let accountStore: AccountStore | undefined;
let shuttingDown = false;

async function start() {
  const config = loadConfig();
  const created = await createAccountStore(config);
  accountStore = created.store;

  const app = createApp(config, accountStore);
  server = createServer(app);
  server.on("error", (error) => {
    console.error(JSON.stringify({ level: "error", event: "server_error", message: error.message }));
    process.exitCode = 1;
  });

  server.listen(config.port, () => {
    console.log(JSON.stringify({
      level: created.mode === "memory" ? "warn" : "info",
      event: "api_started",
      port: config.port,
      environment: config.nodeEnv,
      accountStore: created.mode,
      ...(created.mode === "memory" ? { note: "Development accounts and sessions reset when the API restarts." } : {})
    }));
  });
}

async function shutdown(signal: NodeJS.Signals) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(JSON.stringify({ level: "info", event: "api_shutdown_started", signal }));

  if (server?.listening) {
    await new Promise<void>((resolve) => server?.close(() => resolve()));
  }
  await accountStore?.close();
  console.log(JSON.stringify({ level: "info", event: "api_shutdown_complete" }));
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

void start().catch((error: unknown) => {
  console.error(JSON.stringify({
    level: "error",
    event: "api_startup_error",
    errorName: error instanceof Error ? error.name : "UnknownError",
    message: "API failed to start. Check private configuration and database connectivity."
  }));
  process.exitCode = 1;
});
