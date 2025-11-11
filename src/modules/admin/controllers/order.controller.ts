import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { Order } from "../../order/models/Order";
import { Product } from "../../product/models/Product";
import { User } from "../../user/models/User";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { Op } from "sequelize";

class AdminOrderController {
  async getAllOrders(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        sellerId,
        search,
        startDate,
        endDate,
      } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      const whereClause: any = {};

      if (status) {
        whereClause.status = status;
      }

      if (sellerId) {
        whereClause.sellerId = sellerId;
      }

      if (search) {
        whereClause[Op.or] = [
          { customerEmail: { [Op.iLike]: `%${search}%` } },
          { paymentReference: { [Op.iLike]: `%${search}%` } },
        ];
      }

      if (startDate && endDate) {
        whereClause.createdAt = {
          [Op.between]: [
            new Date(startDate as string),
            new Date(endDate as string),
          ],
        };
      }

      const { count, rows: orders } = await Order.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "coverImage", "price"],
          },
          {
            model: User,
            as: "seller",
            attributes: ["id", "email", "firstName", "lastName"],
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
          orders,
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

  async getOrderById(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const order = await Order.findByPk(id, {
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "coverImage", "price", "productType"],
          },
          {
            model: User,
            as: "seller",
            attributes: ["id", "email", "firstName", "lastName"],
          },
          {
            model: User,
            as: "customer",
            attributes: ["id", "email", "firstName", "lastName"],
          },
        ],
      });

      if (!order) {
        throw ErrorHandler.notFound("Order not found");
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
}

export default new AdminOrderController();
