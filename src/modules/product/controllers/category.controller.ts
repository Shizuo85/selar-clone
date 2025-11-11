import { Request, Response, NextFunction } from "express";
import categoryService from "../services/category.service";

class CategoryController {
  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await categoryService.createCategory(req.body);
      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async getAllCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await categoryService.getAllCategories();
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async getCategoryById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await categoryService.getCategoryById(req.params.id);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await categoryService.updateCategory(
        req.params.id,
        req.body
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await categoryService.deleteCategory(req.params.id);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }
}

export default new CategoryController();
