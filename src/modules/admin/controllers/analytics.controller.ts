import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { User } from "../../user/models/User";
import { Product } from "../../product/models/Product";
import { Order, OrderStatus } from "../../order/models/Order";
import { sequelize } from "../../../database/connection";
import { Op } from "sequelize";

class AdminAnalyticsController {
  async getDashboardStats(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const totalUsers = await User.count();
      const totalCustomers = await User.count({ where: { role: "CUSTOMER" } });
      const totalSellers = await User.count({ where: { role: "SELLER" } });

      const totalProducts = await Product.count();
      const publishedProducts = await Product.count({
        where: { status: "PUBLISHED" },
      });

      const totalOrders = await Order.count();
      const paidOrders = await Order.count({
        where: { status: OrderStatus.PAID },
      });
      const pendingOrders = await Order.count({
        where: { status: OrderStatus.PENDING },
      });

      const orders = await Order.findAll({
        where: { status: OrderStatus.PAID },
      });

      const totalRevenue = orders.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      );

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayUsers = await User.count({
        where: {
          createdAt: { [Op.gte]: today },
        },
      });

      const todayOrders = await Order.count({
        where: {
          createdAt: { [Op.gte]: today },
          status: OrderStatus.PAID,
        },
      });

      const todayRevenue = await Order.findAll({
        where: {
          createdAt: { [Op.gte]: today },
          status: OrderStatus.PAID,
        },
      });

      const todayRevenueTotal = todayRevenue.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      );

      return res.status(200).json({
        status: true,
        message: "Dashboard stats retrieved successfully",
        data: {
          users: {
            total: totalUsers,
            customers: totalCustomers,
            sellers: totalSellers,
          },
          products: {
            total: totalProducts,
            published: publishedProducts,
            draft: totalProducts - publishedProducts,
          },
          orders: {
            total: totalOrders,
            paid: paidOrders,
            pending: pendingOrders,
          },
          revenue: {
            total: totalRevenue,
            currency: "NGN",
          },
          today: {
            newUsers: todayUsers,
            orders: todayOrders,
            revenue: todayRevenueTotal,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueAnalytics(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { period = "30days" } = req.query;

      const now = new Date();
      let startDate: Date;

      switch (period) {
        case "7days":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "30days":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case "90days":
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }

      const orders = await Order.findAll({
        where: {
          status: OrderStatus.PAID,
          createdAt: { [Op.gte]: startDate },
        },
      });

      const totalRevenue = orders.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      );

      const revenueBySeller = await Order.findAll({
        attributes: [
          "sellerId",
          [sequelize.fn("SUM", sequelize.col("Order.amount")), "totalRevenue"],
          [sequelize.fn("COUNT", sequelize.col("Order.id")), "orderCount"],
        ],
        where: {
          status: OrderStatus.PAID,
          createdAt: { [Op.gte]: startDate },
        },
        include: [
          {
            model: User,
            as: "seller",
            attributes: ["id", "email", "firstName", "lastName"],
          },
        ],
        group: ["sellerId", "seller.id"],
        order: [[sequelize.literal('"totalRevenue"'), "DESC"]],
        limit: 10,
        raw: false,
      });

      const revenueByCategory = await Order.findAll({
        attributes: [
          [sequelize.fn("SUM", sequelize.col("Order.amount")), "totalRevenue"],
          [sequelize.fn("COUNT", sequelize.col("Order.id")), "orderCount"],
        ],
        where: {
          status: OrderStatus.PAID,
          createdAt: { [Op.gte]: startDate },
        },
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["categoryId"],
            required: true,
          },
        ],
        group: ["product.categoryId"],
        order: [[sequelize.literal('"totalRevenue"'), "DESC"]],
        limit: 10,
        raw: true,
      });

      return res.status(200).json({
        status: true,
        message: "Revenue analytics retrieved successfully",
        data: {
          period,
          totalRevenue,
          totalOrders: orders.length,
          topSellers: revenueBySeller.map((item: any) => ({
            seller: item.seller,
            revenue: Number(item.getDataValue("totalRevenue")),
            orders: Number(item.getDataValue("orderCount")),
          })),
          revenueByCategory: revenueByCategory.map((item: any) => ({
            categoryId: item["product.categoryId"],
            revenue: Number(item.totalRevenue),
            orders: Number(item.orderCount),
          })),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getSalesAnalytics(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { period = "30days" } = req.query;

      const now = new Date();
      let startDate: Date;

      switch (period) {
        case "7days":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "30days":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case "90days":
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }

      const totalOrders = await Order.count({
        where: { createdAt: { [Op.gte]: startDate } },
      });

      const successfulOrders = await Order.count({
        where: {
          status: OrderStatus.PAID,
          createdAt: { [Op.gte]: startDate },
        },
      });

      const successRate =
        totalOrders > 0 ? (successfulOrders / totalOrders) * 100 : 0;

      const bestSellingProducts = await Order.findAll({
        attributes: [
          "productId",
          [sequelize.fn("COUNT", sequelize.col("Order.id")), "orderCount"],
          [sequelize.fn("SUM", sequelize.col("Order.amount")), "totalRevenue"],
        ],
        where: {
          status: OrderStatus.PAID,
          createdAt: { [Op.gte]: startDate },
        },
        include: [
          {
            model: Product,
            as: "product",
            attributes: ["id", "title", "coverImage", "price"],
          },
        ],
        group: ["productId", "product.id"],
        order: [[sequelize.literal('"orderCount"'), "DESC"]],
        limit: 10,
        raw: false,
      });

      const topSellers = await Order.findAll({
        attributes: [
          "sellerId",
          [sequelize.fn("COUNT", sequelize.col("Order.id")), "orderCount"],
          [sequelize.fn("SUM", sequelize.col("Order.amount")), "totalRevenue"],
        ],
        where: {
          status: OrderStatus.PAID,
          createdAt: { [Op.gte]: startDate },
        },
        include: [
          {
            model: User,
            as: "seller",
            attributes: ["id", "email", "firstName", "lastName"],
          },
        ],
        group: ["sellerId", "seller.id"],
        order: [[sequelize.literal('"orderCount"'), "DESC"]],
        limit: 10,
        raw: false,
      });

      return res.status(200).json({
        status: true,
        message: "Sales analytics retrieved successfully",
        data: {
          period,
          totalOrders,
          successfulOrders,
          successRate: Number(successRate.toFixed(2)),
          bestSellingProducts: bestSellingProducts.map((item: any) => ({
            product: item.product,
            orderCount: Number(item.getDataValue("orderCount")),
            revenue: Number(item.getDataValue("totalRevenue")),
          })),
          topSellers: topSellers.map((item: any) => ({
            seller: item.seller,
            orderCount: Number(item.getDataValue("orderCount")),
            revenue: Number(item.getDataValue("totalRevenue")),
          })),
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminAnalyticsController();
