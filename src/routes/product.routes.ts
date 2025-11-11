import { Router } from "express";
import productController from "../modules/product/controllers/product.controller";
import productMiddleware from "../modules/product/middleware/product.middleware";
import authMiddleware from "../modules/auth/middleware/auth.middleware";
import upload from "../config/multer.config";

const router = Router();

router.get("/products/marketplace", productController.getPublishedProducts);

router.get("/products/key/:productKey", productController.getProductByKey);

router.get("/products/:id", productController.getProductById);

router.post(
  "/products",
  authMiddleware.authenticate,
  upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "productFile", maxCount: 1 },
  ]),
  productMiddleware.createProduct,
  productController.createProduct
);

router.get(
  "/products",
  authMiddleware.authenticate,
  productController.getAllProducts
);

router.put(
  "/products/:id",
  authMiddleware.authenticate,
  upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "productFile", maxCount: 1 },
  ]),
  productMiddleware.updateProduct,
  productController.updateProduct
);

router.delete(
  "/products/:id",
  authMiddleware.authenticate,
  productController.deleteProduct
);

router.post(
  "/products/:id/publish",
  authMiddleware.authenticate,
  productController.publishProduct
);

router.post(
  "/products/:id/unpublish",
  authMiddleware.authenticate,
  productController.unpublishProduct
);

export default router;
