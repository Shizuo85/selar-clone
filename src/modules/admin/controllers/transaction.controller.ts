import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { Transaction } from "../../payment/models/Transaction";
import { Order } from "../../order/models/Order";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { Op } from "sequelize";

class AdminTransactionController {
  async getAllTransactions(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { page = 1, limit = 20, status, startDate, endDate } = req.query;

      const offset = (Number(page) - 1) * Number(limit);
      const whereClause: any = {};

      if (status) {
        whereClause.status = status;
      }

      if (startDate && endDate) {
        whereClause.createdAt = {
          [Op.between]: [
            new Date(startDate as string),
            new Date(endDate as string),
          ],
        };
      }

      const { count, rows: transactions } = await Transaction.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Order,
            as: "order",
            attributes: ["id", "customerEmail", "customerName", "amount"],
          },
        ],
        order: [["createdAt", "DESC"]],
        limit: Number(limit),
        offset,
      });

      return res.status(200).json({
        status: true,
        message: "Transactions retrieved successfully",
        data: {
          transactions,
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

  async getTransactionById(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.params;

      const transaction = await Transaction.findByPk(id, {
        include: [
          {
            model: Order,
            as: "order",
            attributes: [
              "id",
              "customerEmail",
              "customerName",
              "amount",
              "status",
              "productId",
            ],
          },
        ],
      });

      if (!transaction) {
        throw ErrorHandler.notFound("Transaction not found");
      }

      return res.status(200).json({
        status: true,
        message: "Transaction retrieved successfully",
        data: transaction,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminTransactionController();
