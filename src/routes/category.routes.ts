import { Router } from "express";
import categoryController from "../modules/product/controllers/category.controller";

const router = Router();

router.get("/categories", categoryController.getAllCategories);
router.get("/categories/:id", categoryController.getCategoryById);

export default router;
