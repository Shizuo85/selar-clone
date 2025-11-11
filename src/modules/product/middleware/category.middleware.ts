import { Request, Response, NextFunction } from "express";
import categorySchema from "../schemas/category.schema";

class CategoryMiddleware {
  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      req.body = await categorySchema.createCategory.validateAsync(req.body);
      return next();
    } catch (err: any) {
      err.status = 422;
      return next(err);
    }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      req.body = await categorySchema.updateCategory.validateAsync(req.body);
      return next();
    } catch (err: any) {
      err.status = 422;
      return next(err);
    }
  }
}

export default new CategoryMiddleware();
