import { Router } from "express";
import paymentController from "../modules/payment/controllers/payment.controller";

const router = Router();

router.post("/:orderId/initialize", paymentController.initializePayment);

// Support both query parameter and path parameter for payment verification
router.get("/verify/:reference", paymentController.verifyPayment);
router.get("/verify", paymentController.verifyPayment);

router.post("/webhook", paymentController.handleWebhook);

export default router;
