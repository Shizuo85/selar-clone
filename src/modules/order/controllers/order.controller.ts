import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { Order, OrderStatus } from "../models/Order";
import { Product } from "../../product/models/Product";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import path from "path";
import fs from "fs";

class OrderController {
  async downloadProduct(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;
      const userId = req.user; // Authenticated user ID

      if (!token) {
        throw ErrorHandler.badRequest("Download token is required");
      }

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const order = await Order.findOne({
        where: { downloadToken: token },
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "productFiles", "productType"],
          },
        ],
      });

      if (!order) {
        throw ErrorHandler.notFound("Invalid or expired download link");
      }

      // Verify the authenticated user owns this order
      if (order.customerId !== userId) {
        throw ErrorHandler.forbidden(
          "You don't have permission to download this product"
        );
      }

      if (order.status !== OrderStatus.PAID) {
        throw ErrorHandler.forbidden("Order payment not completed");
      }

      const product = (order as any).product as Product;

      if (!product || !product.productFiles) {
        throw ErrorHandler.notFound("Product file not found");
      }

      const filePath = path.join(
        process.cwd(),
        "uploads",
        "products",
        product.productFiles
      );

      if (!fs.existsSync(filePath)) {
        throw ErrorHandler.notFound("Product file does not exist on server");
      }

      await order.update({
        downloadCount: order.downloadCount + 1,
      });

      const stat = fs.statSync(filePath);
      const fileSize = stat.size;

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${encodeURIComponent(
          product.title
        )}_${path.basename(product.productFiles || "")}"`
      );
      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader("Content-Length", fileSize.toString());

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      fileStream.on("error", (error) => {
        console.error("File stream error:", error);
        if (!res.headersSent) {
          next(ErrorHandler.serverError("Error streaming file"));
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { orderId } = req.params;
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const order = await Order.findByPk(orderId, {
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "coverImage", "productType", "price"],
          },
        ],
      });

      if (!order) {
        throw ErrorHandler.notFound("Order not found");
      }

      // Verify user owns this order (either as customer or seller)
      if (order.customerId !== userId && order.sellerId !== userId) {
        throw ErrorHandler.forbidden(
          "You don't have permission to view this order"
        );
      }

      return res.status(200).json({
        status: true,
        message: "Order retrieved successfully",
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerOrders(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const orders = await Order.findAll({
        where: { customerId: userId },
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "coverImage", "productType", "price"],
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        status: true,
        message: "Orders retrieved successfully",
        data: {
          total: orders.length,
          orders,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getSellerOrders(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { status, page = 1, limit = 20 } = req.query;

      const whereClause: any = { sellerId: userId };

      if (status) {
        whereClause.status = status;
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: orders } = await Order.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "coverImage", "productType", "price"],
          },
        ],
        order: [["createdAt", "DESC"]],
        limit: Number(limit),
        offset,
      });

      return res.status(200).json({
        status: true,
        message: "Orders retrieved successfully",
        data: {
          total: count,
          totalPages: Math.ceil(count / Number(limit)),
          currentPage: Number(page),
          orders,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new OrderController();
