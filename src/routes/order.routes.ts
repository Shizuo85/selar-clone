import { Router } from "express";
import orderController from "../modules/order/controllers/order.controller";
import authMiddleware from "../modules/auth/middleware/auth.middleware";

const router = Router();

router.get(
  "/download/:token",
  authMiddleware.authenticate,
  orderController.downloadProduct
);

router.get(
  "/:orderId",
  authMiddleware.authenticate,
  orderController.getOrderById
);

router.get(
  "/customer/all",
  authMiddleware.authenticate,
  orderController.getCustomerOrders
);

router.get(
  "/seller/all",
  authMiddleware.authenticate,
  orderController.getSellerOrders
);

export default router;
