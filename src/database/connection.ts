import { Sequelize } from "sequelize";
import { logger } from "../lib/logger";
import { initializeAssociations } from "./associations";

const sequelize = new Sequelize(
  process.env.PG_DATABASE!,
  process.env.PG_USER!,
  process.env.PG_PASSWORD!,
  {
    host: process.env.PG_HOST || "localhost",
    port: parseInt(process.env.PG_PORT || "5432"),
    dialect: "postgres",
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

// Test database connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
  } catch (error) {
    logger.error("❌ Database connection failed:", error);
    process.exit(1);
  }
};

// Sync database (create tables)
const syncDB = async () => {
  try {
    await initializeAssociations();

    await sequelize.sync({ force: false, alter: true });
  } catch (error) {
    logger.error("❌ Database sync failed:", error);
  }
};

export { sequelize, connectDB, syncDB };
