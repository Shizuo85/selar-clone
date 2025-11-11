import { Router } from "express";
import analyticsController from "../modules/analytics/controllers/analytics.controller";
import authMiddleware from "../modules/auth/middleware/auth.middleware";

const router = Router();

router.get(
  "/sales-overview",
  authMiddleware.authenticate,
  analyticsController.getSalesOverview
);

router.get(
  "/customer-insights",
  authMiddleware.authenticate,
  analyticsController.getCustomerInsights
);

router.get(
  "/revenue-chart",
  authMiddleware.authenticate,
  analyticsController.getRevenueChart
);

export default router;
