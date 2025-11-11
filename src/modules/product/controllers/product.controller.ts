import { Response, NextFunction } from "express";
import productService from "../services/product.service";
import CustomRequest from "../../../lib/custom.request";
import { marketplaceQuerySchema } from "../schemas/marketplace-query.schema";

class ProductController {
  async createProduct(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const sellerId = req.user;

      if (!sellerId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      const uploadedFiles = req.files as {
        [fieldname: string]: Express.Multer.File[];
      };
      const files = {
        coverImage: uploadedFiles?.["coverImage"]?.[0],
        productFile: uploadedFiles?.["productFile"]?.[0],
      };

      const result = await productService.createProduct(
        req.body,
        sellerId,
        files
      );
      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async getAllProducts(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const sellerId = req.user;

      if (!sellerId) {
        return res.status(401).json({
          message: "Unauthorized - Authentication required",
        });
      }

      const result = await productService.getAllProducts(sellerId);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async getPublishedProducts(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const validated = await marketplaceQuerySchema.validateAsync(req.query, {
        stripUnknown: true,
      });

      const result = await productService.getPublishedProducts(validated);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async getProductById(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.getProductById(req.params.id);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async getProductByKey(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const result = await productService.getProductByKey(
        req.params.productKey
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async updateProduct(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const sellerId = req.user;

      if (!sellerId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      const uploadedFiles = req.files as {
        [fieldname: string]: Express.Multer.File[];
      };
      const files = {
        coverImage: uploadedFiles?.["coverImage"]?.[0],
        productFile: uploadedFiles?.["productFile"]?.[0],
      };

      const result = await productService.updateProduct(
        req.params.id,
        sellerId,
        req.body,
        files
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async deleteProduct(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const sellerId = req.user;

      if (!sellerId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      const result = await productService.deleteProduct(
        req.params.id,
        sellerId
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async publishProduct(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const sellerId = req.user;

      if (!sellerId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      const result = await productService.publishProduct(
        req.params.id,
        sellerId
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async unpublishProduct(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const sellerId = req.user;

      if (!sellerId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      const result = await productService.unpublishProduct(
        req.params.id,
        sellerId
      );
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }
}

export default new ProductController();
