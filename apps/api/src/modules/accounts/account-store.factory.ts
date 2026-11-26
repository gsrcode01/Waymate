import type { AppConfig } from "../../config.js";
import type { AccountStore } from "./account.store.js";
import { MemoryAccountStore } from "./memory-account.store.js";
import { MongoAccountStore } from "./mongo-account.store.js";

export async function createAccountStore(config: AppConfig): Promise<{ store: AccountStore; mode: "memory" | "mongodb" }> {
  if (config.mongodbUri) {
    return {
      store: await MongoAccountStore.connect(config.mongodbUri, config.mongodbDatabase),
      mode: "mongodb"
    };
  }

  if (config.nodeEnv === "production") {
    throw new Error("Persistent account storage is required in production.");
  }

  return { store: new MemoryAccountStore(), mode: "memory" };
}
