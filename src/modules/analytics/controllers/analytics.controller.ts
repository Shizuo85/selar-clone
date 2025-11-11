import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { Order, OrderStatus } from "../../order/models/Order";
import { Product } from "../../product/models/Product";
import {
  Transaction,
  TransactionStatus,
} from "../../payment/models/Transaction";
import { User } from "../../user/models/User";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { Op } from "sequelize";
import { sequelize } from "../../../database/connection";

class AnalyticsController {
  async getSalesOverview(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { startDate, endDate, period } = req.query;

      // Calculate date range
      let dateFilter: any = {};
      const now = new Date();

      if (period) {
        switch (period) {
          case "7days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "30days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "90days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "1year":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000),
              },
            };
            break;
        }
      } else if (startDate && endDate) {
        dateFilter = {
          createdAt: {
            [Op.between]: [
              new Date(startDate as string),
              new Date(endDate as string),
            ],
          },
        };
      }

      // Get all orders for seller
      const orders = await Order.findAll({
        where: {
          sellerId: userId,
          ...dateFilter,
        },
      });

      const paidOrders = orders.filter(
        (order) => order.status === OrderStatus.PAID
      );
      const pendingOrders = orders.filter(
        (order) => order.status === OrderStatus.PENDING
      );
      const failedOrders = orders.filter(
        (order) => order.status === OrderStatus.FAILED
      );

      // Calculate total revenue
      const totalRevenue = paidOrders.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      );

      // Calculate average order value
      const averageOrderValue =
        paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;

      // Get successful transactions
      const orderIds = orders.map((order) => order.id);
      const successfulTransactions = await Transaction.count({
        where: {
          orderId: orderIds,
          status: TransactionStatus.SUCCESS,
        },
      });

      // Calculate conversion rate (successful payments / total orders)
      const conversionRate =
        orders.length > 0 ? (paidOrders.length / orders.length) * 100 : 0;

      // Get total products
      const totalProducts = await Product.count({
        where: { sellerId: userId },
      });

      const publishedProducts = await Product.count({
        where: { sellerId: userId, status: "PUBLISHED" },
      });

      return res.status(200).json({
        status: true,
        message: "Sales overview retrieved successfully",
        data: {
          revenue: {
            total: totalRevenue,
            currency: "NGN",
            formatted: `NGN ${totalRevenue.toLocaleString()}`,
          },
          orders: {
            total: orders.length,
            paid: paidOrders.length,
            pending: pendingOrders.length,
            failed: failedOrders.length,
          },
          metrics: {
            averageOrderValue: Number(averageOrderValue.toFixed(2)),
            conversionRate: Number(conversionRate.toFixed(2)),
            successfulTransactions,
          },
          products: {
            total: totalProducts,
            published: publishedProducts,
            draft: totalProducts - publishedProducts,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getProductPerformance(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { startDate, endDate, period, limit = 10 } = req.query;

      // Calculate date range
      let dateFilter: any = {};
      const now = new Date();

      if (period) {
        switch (period) {
          case "7days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "30days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "90days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
              },
            };
            break;
        }
      } else if (startDate && endDate) {
        dateFilter = {
          createdAt: {
            [Op.between]: [
              new Date(startDate as string),
              new Date(endDate as string),
            ],
          },
        };
      }

      const productPerformance = await Order.findAll({
        attributes: [
          "productId",
          [sequelize.fn("COUNT", sequelize.col("Order.id")), "totalOrders"],
          [
            sequelize.fn(
              "SUM",
              sequelize.literal(
                "CASE WHEN \"Order\".status = 'PAID' THEN 1 ELSE 0 END"
              )
            ),
            "paidOrders",
          ],
          [
            sequelize.fn(
              "SUM",
              sequelize.literal(
                'CASE WHEN "Order".status = \'PAID\' THEN "Order".amount ELSE 0 END'
              )
            ),
            "totalRevenue",
          ],
        ],
        where: {
          sellerId: userId,
          ...dateFilter,
        },
        include: [
          {
            model: Product,
            as: "product",
            attributes: [
              "id",
              "title",
              "slug",
              "coverImage",
              "price",
              "productType",
            ],
          },
        ],
        group: ["productId", "product.id"],
        order: [[sequelize.literal("totalRevenue"), "DESC"]],
        limit: Number(limit),
        raw: false,
      });

      const formattedPerformance = productPerformance.map((item: any) => {
        const product = item.product;
        return {
          product: {
            id: product.id,
            title: product.title,
            slug: product.slug,
            coverImage: product.coverImage,
            price: product.price,
            productType: product.productType,
          },
          metrics: {
            totalOrders: Number(item.getDataValue("totalOrders")),
            paidOrders: Number(item.getDataValue("paidOrders")),
            totalRevenue: Number(item.getDataValue("totalRevenue")),
            conversionRate:
              Number(item.getDataValue("totalOrders")) > 0
                ? (
                    (Number(item.getDataValue("paidOrders")) /
                      Number(item.getDataValue("totalOrders"))) *
                    100
                  ).toFixed(2)
                : 0,
          },
        };
      });

      return res.status(200).json({
        status: true,
        message: "Product performance retrieved successfully",
        data: {
          products: formattedPerformance,
          totalProducts: formattedPerformance.length,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerInsights(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { startDate, endDate, period } = req.query;

      let dateFilter: any = {};
      const now = new Date();

      if (period) {
        switch (period) {
          case "7days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "30days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
              },
            };
            break;
          case "90days":
            dateFilter = {
              createdAt: {
                [Op.gte]: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
              },
            };
            break;
        }
      } else if (startDate && endDate) {
        dateFilter = {
          createdAt: {
            [Op.between]: [
              new Date(startDate as string),
              new Date(endDate as string),
            ],
          },
        };
      }

      const orders = await Order.findAll({
        where: {
          sellerId: userId,
          status: OrderStatus.PAID,
          ...dateFilter,
        },
        attributes: ["customerId", "customerEmail", "createdAt"],
      });

      const uniqueCustomers = new Set(orders.map((order) => order.customerId));
      const totalCustomers = uniqueCustomers.size;

      const customerOrderCounts = new Map<string, number>();
      orders.forEach((order) => {
        const count = customerOrderCounts.get(order.customerId) || 0;
        customerOrderCounts.set(order.customerId, count + 1);
      });

      const returningCustomers = Array.from(
        customerOrderCounts.values()
      ).filter((count) => count > 1).length;

      const newCustomers = totalCustomers - returningCustomers;

      const totalRevenue = orders.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      );
      const averageCustomerValue =
        totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

      const topCustomers = Array.from(customerOrderCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      const topCustomersWithDetails = await Promise.all(
        topCustomers.map(async ([customerId, orderCount]) => {
          const customer = await User.findByPk(customerId, {
            attributes: ["id", "email", "firstName", "lastName"],
          });

          const customerOrders = orders.filter(
            (order) => order.customerId === customerId
          );
          const totalSpent = customerOrders.reduce(
            (sum, order) => sum + Number(order.amount),
            0
          );

          return {
            customer: customer
              ? {
                  id: customer.id,
                  email: customer.email,
                  name: `${customer.firstName || ""} ${
                    customer.lastName || ""
                  }`.trim(),
                }
              : null,
            metrics: {
              totalOrders: orderCount,
              totalSpent: Number(totalSpent.toFixed(2)),
              averageOrderValue: Number((totalSpent / orderCount).toFixed(2)),
            },
          };
        })
      );

      return res.status(200).json({
        status: true,
        message: "Customer insights retrieved successfully",
        data: {
          summary: {
            totalCustomers,
            newCustomers,
            returningCustomers,
            returningCustomerRate:
              totalCustomers > 0
                ? Number(
                    ((returningCustomers / totalCustomers) * 100).toFixed(2)
                  )
                : 0,
          },
          metrics: {
            averageCustomerValue: Number(averageCustomerValue.toFixed(2)),
            totalOrders: orders.length,
            averageOrdersPerCustomer:
              totalCustomers > 0
                ? Number((orders.length / totalCustomers).toFixed(2))
                : 0,
          },
          topCustomers: topCustomersWithDetails,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getRevenueChart(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user;

      if (!userId) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      const { period = "30days" } = req.query;

      // Calculate date range
      const now = new Date();
      let startDate: Date;
      let groupBy: string;

      switch (period) {
        case "7days":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          groupBy = "day";
          break;
        case "30days":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          groupBy = "day";
          break;
        case "90days":
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
          groupBy = "week";
          break;
        case "1year":
          startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          groupBy = "month";
          break;
        default:
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          groupBy = "day";
      }

      // Get orders grouped by date
      const orders = await Order.findAll({
        attributes: [
          [sequelize.fn("DATE", sequelize.col("createdAt")), "date"],
          [sequelize.fn("COUNT", sequelize.col("id")), "orderCount"],
          [
            sequelize.fn(
              "SUM",
              sequelize.literal(
                'CASE WHEN "Order".status = \'PAID\' THEN "Order".amount ELSE 0 END'
              )
            ),
            "revenue",
          ],
        ],
        where: {
          sellerId: userId,
          createdAt: {
            [Op.gte]: startDate,
          },
        },
        group: [sequelize.fn("DATE", sequelize.col("createdAt"))],
        order: [[sequelize.fn("DATE", sequelize.col("createdAt")), "ASC"]],
        raw: true,
      });

      const chartData = orders.map((item: any) => ({
        date: item.date,
        orderCount: Number(item.orderCount),
        revenue: Number(item.revenue),
      }));

      return res.status(200).json({
        status: true,
        message: "Revenue chart data retrieved successfully",
        data: {
          period,
          groupBy,
          chart: chartData,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AnalyticsController();
