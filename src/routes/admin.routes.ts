import { Router } from "express";
import adminMiddleware from "../modules/admin/middleware/admin.middleware";
import adminUserController from "../modules/admin/controllers/user.controller";
import adminUserMiddleware from "../modules/admin/middleware/user.middleware";
import adminOrderController from "../modules/admin/controllers/order.controller";
import adminTransactionController from "../modules/admin/controllers/transaction.controller";
import adminAnalyticsController from "../modules/admin/controllers/analytics.controller";
import adminProductController from "../modules/admin/controllers/product.controller";
import adminProductMiddleware from "../modules/admin/middleware/product.middleware";
import categoryController from "../modules/product/controllers/category.controller";
import categoryMiddleware from "../modules/product/middleware/category.middleware";

const router = Router();

router.get(
  "/users",
  adminMiddleware.authenticate,
  adminUserController.getAllUsers
);

router.get(
  "/users/:id",
  adminMiddleware.authenticate,
  adminUserController.getUserById
);

router.patch(
  "/users/:id/role",
  adminMiddleware.authenticate,
  adminUserMiddleware.updateUserRole,
  adminUserController.updateUserRole
);

router.patch(
  "/users/:id/suspend",
  adminMiddleware.authenticate,
  adminUserController.suspendUser
);

router.patch(
  "/users/:id/activate",
  adminMiddleware.authenticate,
  adminUserController.activateUser
);

router.delete(
  "/users/:id",
  adminMiddleware.authenticate,
  adminUserController.deleteUser
);

router.get(
  "/users/:id/stats",
  adminMiddleware.authenticate,
  adminUserController.getSellerStats
);

router.post(
  "/categories",
  adminMiddleware.authenticate,
  categoryMiddleware.createCategory,
  categoryController.createCategory
);

router.put(
  "/categories/:id",
  adminMiddleware.authenticate,
  categoryMiddleware.updateCategory,
  categoryController.updateCategory
);

router.delete(
  "/categories/:id",
  adminMiddleware.authenticate,
  categoryController.deleteCategory
);

router.get(
  "/products",
  adminMiddleware.authenticate,
  adminProductController.getAllProducts
);

router.get(
  "/products/:id",
  adminMiddleware.authenticate,
  adminProductController.getProductById
);

router.delete(
  "/products/:id",
  adminMiddleware.authenticate,
  adminProductController.deleteProduct
);

router.patch(
  "/products/:id/status",
  adminMiddleware.authenticate,
  adminProductMiddleware.updateProductStatus,
  adminProductController.updateProductStatus
);

router.get(
  "/orders",
  adminMiddleware.authenticate,
  adminOrderController.getAllOrders
);

router.get(
  "/orders/:id",
  adminMiddleware.authenticate,
  adminOrderController.getOrderById
);

router.get(
  "/transactions",
  adminMiddleware.authenticate,
  adminTransactionController.getAllTransactions
);

router.get(
  "/transactions/:id",
  adminMiddleware.authenticate,
  adminTransactionController.getTransactionById
);

router.get(
  "/dashboard/stats",
  adminMiddleware.authenticate,
  adminAnalyticsController.getDashboardStats
);

router.get(
  "/analytics/revenue",
  adminMiddleware.authenticate,
  adminAnalyticsController.getRevenueAnalytics
);

router.get(
  "/analytics/sales",
  adminMiddleware.authenticate,
  adminAnalyticsController.getSalesAnalytics
);

export default router;
