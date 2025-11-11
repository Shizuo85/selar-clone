import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import categoryRoutes from "./category.routes";
import productRoutes from "./product.routes";
import paymentRoutes from "./payment.routes";
import checkoutRoutes from "./checkout.routes";
import orderRoutes from "./order.routes";
import transactionRoutes from "./transaction.routes";
import analyticsRoutes from "./analytics.routes";
import adminRoutes from "./admin.routes";

const router = Router();

// Health check endpoint
router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Selar Clone API is running!",
    timestamp: new Date().toISOString(),
  });
});

// Auth routes
router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/", categoryRoutes);
router.use("/", productRoutes);
router.use("/payments", paymentRoutes);
router.use("/checkout", checkoutRoutes);
router.use("/orders", orderRoutes);
router.use("/transactions", transactionRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/admin", adminRoutes);

export default router;
