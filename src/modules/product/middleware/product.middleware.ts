import { Request, Response, NextFunction } from "express";
import productSchema from "../schemas/product.schema";

class ProductMiddleware {
  async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      req.body = await productSchema.createProduct.validateAsync(req.body);
      return next();
    } catch (err: any) {
      err.status = 422;
      return next(err);
    }
  }

  async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      req.body = await productSchema.updateProduct.validateAsync(req.body);
      return next();
    } catch (err: any) {
      err.status = 422;
      return next(err);
    }
  }
}

export default new ProductMiddleware();
