import { Order, OrderStatus } from "../models/Order";
import { Product } from "../../product/models/Product";
import { User } from "../../user/models/User";
import { Op } from "sequelize";
import { CreateOrderData, OrderFilters } from "../types/order.types";

class OrderRepository {
  async create(data: CreateOrderData) {
    return await Order.create(data);
  }

  async findById(orderId: string) {
    return await Order.findByPk(orderId, {
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "title", "slug", "productKey", "coverImage"],
        },
        {
          model: User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: User,
          as: "seller",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
    });
  }

  async findByReference(paymentReference: string) {
    return await Order.findOne({
      where: { paymentReference },
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "title", "slug", "productKey", "productFiles"],
        },
        {
          model: User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
    });
  }

  async findByDownloadToken(downloadToken: string) {
    return await Order.findOne({
      where: {
        downloadToken,
        status: OrderStatus.PAID,
      },
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "title", "productFiles", "fileType"],
        },
      ],
    });
  }

  async findAll(filters: OrderFilters) {
    const {
      status,
      productId,
      customerId,
      sellerId,
      startDate,
      endDate,
      sortBy = "createdAt",
      order = "DESC",
      page = 1,
      limit = 20,
    } = filters;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (productId) {
      where.productId = productId;
    }

    if (customerId) {
      where.customerId = customerId;
    }

    if (sellerId) {
      where.sellerId = sellerId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt[Op.gte] = startDate;
      }
      if (endDate) {
        where.createdAt[Op.lte] = endDate;
      }
    }

    const offset = (page - 1) * limit;

    const validSortFields = ["createdAt", "updatedAt", "amount", "paidAt"];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";

    const { count, rows } = await Order.findAndCountAll({
      where,
      order: [[sortField, order]],
      limit,
      offset,
      include: [
        {
          model: Product,
          as: "product",
          attributes: ["id", "title", "slug", "productKey", "coverImage"],
        },
        {
          model: User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
    });

    return {
      orders: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  async update(orderId: string, data: Partial<Order>) {
    const order = await Order.findByPk(orderId);
    if (!order) {
      return null;
    }
    await order.update(data);
    return order;
  }

  async updateByReference(paymentReference: string, data: Partial<Order>) {
    const order = await Order.findOne({ where: { paymentReference } });
    if (!order) {
      return null;
    }
    await order.update(data);
    return order;
  }

  async incrementDownloadCount(orderId: string) {
    const order = await Order.findByPk(orderId);
    if (!order) {
      return null;
    }
    await order.increment("downloadCount");
    return order;
  }
}

export default new OrderRepository();
