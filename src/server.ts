import dotenv from "dotenv";

// Load environment variables FIRST
dotenv.config();

import app from "./app";
import { logger } from "./lib/logger";
import { connectDB, syncDB } from "./database/connection";
import { initializeModels } from "./database/models";

const PORT = process.env.PORT || 8080;
let server: any;

const startServer = async () => {
  try {
    await connectDB();
    await initializeModels();

    await syncDB();

    server = app.listen(PORT, () => {
      logger.info(`Server ready on port ${PORT}`);
    });

    process.on("SIGTERM", () => {
      logger.info("SIGTERM received");
      if (server) {
        server.close(() => {
          logger.info("Server closed");
        });
      }
    });

    return server;
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

export default server;
