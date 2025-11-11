import { Router } from "express";
import transactionController from "../modules/payment/controllers/transaction.controller";
import authMiddleware from "../modules/auth/middleware/auth.middleware";

const router = Router();

router.get(
  "/:transactionId",
  authMiddleware.authenticate,
  transactionController.getTransactionById
);

router.get(
  "/reference/:reference",
  authMiddleware.authenticate,
  transactionController.getTransactionByReference
);

router.get(
  "/customer/all",
  authMiddleware.authenticate,
  transactionController.getCustomerTransactions
);

router.get(
  "/seller/all",
  authMiddleware.authenticate,
  transactionController.getSellerTransactions
);

export default router;
