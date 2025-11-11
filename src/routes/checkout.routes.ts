import { Router } from "express";
import checkoutController from "../modules/checkout/controllers/checkout.controller";
import checkoutMiddleware from "../modules/checkout/middleware/checkout.middleware";

const router = Router();

router.post(
  "/",
  checkoutMiddleware.validateCheckout,
  checkoutController.checkout
);

export default router;
