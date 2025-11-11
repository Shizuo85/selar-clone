import { Request, Response, NextFunction } from "express";
import { checkoutSchema } from "../schemas/checkout.schema";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class CheckoutMiddleware {
  async validateCheckout(req: Request, res: Response, next: NextFunction) {
    try {
      const { error, value } = checkoutSchema.validate(req.body, {
        abortEarly: false,
      });

      if (error) {
        const errorMessage = error.details
          .map((detail) => detail.message)
          .join(", ");
        throw ErrorHandler.badRequest(errorMessage);
      }

      req.body = value;
      next();
    } catch (error) {
      next(error);
    }
  }
}

export default new CheckoutMiddleware();
