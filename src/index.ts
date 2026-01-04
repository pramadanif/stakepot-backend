import express from "express";
import cors from "cors";
import { config, validateConfig } from "./config";
import { router } from "./routes";
import { startIndexer } from "./indexer";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/", router);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Error handler
app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
);

/**
 * Start the server and indexer
 */
async function start() {
  try {
    // Validate configuration
    validateConfig();

    // Start the indexer in the background
    console.log("🔄 Starting background indexer...");
    startIndexer().catch((error) => {
      console.error("Indexer error:", error);
      process.exit(1);
    });

    // Start the HTTP server
    app.listen(config.port, () => {
      console.log(`✅ Server running on http://localhost:${config.port}`);
      console.log(`📊 API available at http://localhost:${config.port}/stats`);
      console.log(
        `❤️  Health check available at http://localhost:${config.port}/health`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down gracefully...");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n🛑 Shutting down gracefully...");
  process.exit(0);
});

start();
