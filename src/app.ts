import express, { Express, Request, Response, NextFunction } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import path from "path";

import { logger } from "./lib/logger";
import handlers from "./lib/handlers";
import routes from "./routes";

const app: Express = express();

app.use(compression());
app.use(cors());
app.use(helmet());
app.use(bodyParser.json());
app.set("trust proxy", true);

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

if (process.env.NODE_ENV === "development") {
  app.use((req: Request, res: Response, next: NextFunction) => {
    logger.info(`${req.method} ${req.originalUrl}`);
    next();
  });
}

app.use("/api", routes);

app.use(handlers.Error404Handler);
app.use(handlers.errorHandler);

export default app;
