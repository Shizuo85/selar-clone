import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { updateProductStatusSchema } from "../schemas/product.schema";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class AdminProductMiddleware {
  async updateProductStatus(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { error } = updateProductStatusSchema.validate(req.body);

      if (error) {
        throw ErrorHandler.badRequest(error.details[0].message);
      }

      next();
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminProductMiddleware();
