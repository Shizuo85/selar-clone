import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import checkoutService from "../services/checkout.service";

class CheckoutController {
  async checkout(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const result = await checkoutService.processCheckout(req.body);

      res.status(201).json({
        status: true,
        message: "Checkout initiated successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new CheckoutController();
