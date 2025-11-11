import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { Transaction } from "../models/Transaction";
import { Order } from "../../order/models/Order";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class TransactionController {
  async getTransactionById(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { transactionId } = req.params;
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const transaction = await Transaction.findByPk(transactionId, {
        include: [
          {
            model: Order,
            as: "order",
            attributes: [
              "id",
              "productId",
              "customerId",
              "sellerId",
              "amount",
              "currency",
              "status",
              "customerName",
              "customerEmail",
            ],
          },
        ],
      });

      if (!transaction) {
        throw ErrorHandler.notFound("Transaction not found");
      }

      const order = (transaction as any).order as Order;

      // Verify user owns this transaction (either as customer or seller)
      if (order.customerId !== userId && order.sellerId !== userId) {
        throw ErrorHandler.forbidden(
          "You don't have permission to view this transaction"
        );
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

  async getTransactionByReference(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { reference } = req.params;
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const transaction = await Transaction.findOne({
        where: { reference },
        include: [
          {
            model: Order,
            as: "order",
            attributes: [
              "id",
              "productId",
              "customerId",
              "sellerId",
              "amount",
              "currency",
              "status",
              "customerName",
              "customerEmail",
            ],
          },
        ],
      });

      if (!transaction) {
        throw ErrorHandler.notFound("Transaction not found");
      }

      const order = (transaction as any).order as Order;

      // Verify user owns this transaction (either as customer or seller)
      if (order.customerId !== userId && order.sellerId !== userId) {
        throw ErrorHandler.forbidden(
          "You don't have permission to view this transaction"
        );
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

  async getCustomerTransactions(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { status, page = 1, limit = 20 } = req.query;

      // Get all customer orders first
      const customerOrders = await Order.findAll({
        where: { customerId: userId },
        attributes: ["id"],
      });

      const orderIds = customerOrders.map((order) => order.id);

      const whereClause: any = { orderId: orderIds };

      if (status) {
        whereClause.status = status;
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: transactions } = await Transaction.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Order,
            as: "order",
            attributes: [
              "id",
              "productId",
              "amount",
              "currency",
              "status",
              "customerName",
              "customerEmail",
            ],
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
          total: count,
          totalPages: Math.ceil(count / Number(limit)),
          currentPage: Number(page),
          transactions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getSellerTransactions(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { status, page = 1, limit = 20 } = req.query;

      // Get all seller orders first
      const sellerOrders = await Order.findAll({
        where: { sellerId: userId },
        attributes: ["id"],
      });

      const orderIds = sellerOrders.map((order) => order.id);

      const whereClause: any = { orderId: orderIds };

      if (status) {
        whereClause.status = status;
      }

      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows: transactions } = await Transaction.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Order,
            as: "order",
            attributes: [
              "id",
              "productId",
              "amount",
              "currency",
              "status",
              "customerName",
              "customerEmail",
            ],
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
          total: count,
          totalPages: Math.ceil(count / Number(limit)),
          currentPage: Number(page),
          transactions,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new TransactionController();
