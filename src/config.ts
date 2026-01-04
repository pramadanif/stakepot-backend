import * as dotenv from "dotenv";

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || "3001"),
  nodeEnv: process.env.NODE_ENV || "development",

  // Database
  databaseUrl: process.env.DATABASE_URL || "file:./dev.db",

  // Casper Network
  casperNodeUrl: process.env.CASPER_NODE_URL || "http://localhost:11101/rpc",
  casperChainName: process.env.CASPER_CHAIN_NAME || "casper-net-1",

  // Smart Contract
  casperpotContractHash:
    process.env.CASPERPOT_CONTRACT_HASH ||
    "hash-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",

  // Polling
  pollingInterval: parseInt(process.env.POLLING_INTERVAL || "15000"),

  // Logging
  logLevel: process.env.LOG_LEVEL || "info",
};

export function validateConfig(): void {
  if (
    config.casperpotContractHash.includes("xxxxxxxx")
  ) {
    console.warn(
      "⚠️  Warning: CASPERPOT_CONTRACT_HASH not configured. Set it in .env"
    );
  }
}
