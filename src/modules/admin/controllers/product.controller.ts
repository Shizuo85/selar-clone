import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { Product } from "../../product/models/Product";
import { User } from "../../user/models/User";
import { Category } from "../../product/models/Category";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { Op } from "sequelize";

class AdminProductController {
  async getAllProducts(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        sellerId,
        categoryId,
        search,
      } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      const whereClause: any = {};

      if (status) {
        whereClause.status = status;
      }

      if (sellerId) {
        whereClause.sellerId = sellerId;
      }

      if (categoryId) {
        whereClause.categoryId = categoryId;
      }

      if (search) {
        whereClause[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count, rows: products } = await Product.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: "seller",
            attributes: ["id", "email", "firstName", "lastName"],
          },
          {
            model: Category,
            as: "category",
            attributes: ["id", "name", "slug"],
          },
        ],
        order: [["createdAt", "DESC"]],
        limit: Number(limit),
        offset,
      });

      return res.status(200).json({
        status: true,
        message: "Products retrieved successfully",
        data: {
          products,
          pagination: {
            total: count,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(count / Number(limit)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getProductById(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const product = await Product.findByPk(id, {
        include: [
          {
            model: User,
            as: "seller",
            attributes: ["id", "email", "firstName", "lastName"],
          },
          {
            model: Category,
            as: "category",
            attributes: ["id", "name", "slug"],
          },
        ],
      });

      if (!product) {
        throw ErrorHandler.notFound("Product not found");
      }

      return res.status(200).json({
        status: true,
        message: "Product retrieved successfully",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProduct(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const product = await Product.findByPk(id);

      if (!product) {
        throw ErrorHandler.notFound("Product not found");
      }

      await product.destroy();

      return res.status(200).json({
        status: true,
        message: "Product deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProductStatus(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["DRAFT", "PUBLISHED"].includes(status)) {
        throw ErrorHandler.badRequest("Invalid status value");
      }

      const product = await Product.findByPk(id);

      if (!product) {
        throw ErrorHandler.notFound("Product not found");
      }

      await product.update({ status });

      return res.status(200).json({
        status: true,
        message: "Product status updated successfully",
        data: {
          id: product.id,
          title: product.title,
          status: product.status,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminProductController();
