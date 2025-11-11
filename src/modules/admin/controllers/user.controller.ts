import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { User } from "../../user/models/User";
import { Product } from "../../product/models/Product";
import { Order } from "../../order/models/Order";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { Op } from "sequelize";

class AdminUserController {
  async getAllUsers(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 20, role, isVerified, search } = req.query;

      const offset = (Number(page) - 1) * Number(limit);

      const whereClause: any = {};

      if (role) {
        whereClause.role = role;
      }

      if (isVerified !== undefined) {
        whereClause.isVerified = isVerified === "true";
      }

      if (search) {
        whereClause[Op.or] = [
          { email: { [Op.iLike]: `%${search}%` } },
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count, rows: users } = await User.findAndCountAll({
        where: whereClause,
        attributes: [
          "id",
          "email",
          "firstName",
          "lastName",
          "role",
          "isVerified",
          "isGuest",
          "createdAt",
        ],
        limit: Number(limit),
        offset,
        order: [["createdAt", "DESC"]],
      });

      return res.status(200).json({
        status: true,
        message: "Users retrieved successfully",
        data: {
          users,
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

  async getUserById(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id, {
        attributes: [
          "id",
          "email",
          "firstName",
          "lastName",
          "role",
          "isVerified",
          "isGuest",
          "createdAt",
          "updatedAt",
        ],
      });

      if (!user) {
        throw ErrorHandler.notFound("User not found");
      }

      return res.status(200).json({
        status: true,
        message: "User retrieved successfully",
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateUserRole(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!["CUSTOMER", "SELLER", "ADMIN"].includes(role)) {
        throw ErrorHandler.badRequest("Invalid role value");
      }

      const user = await User.findByPk(id);

      if (!user) {
        throw ErrorHandler.notFound("User not found");
      }

      await user.update({ role });

      return res.status(200).json({
        status: true,
        message: "User role updated successfully",
        data: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async suspendUser(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);

      if (!user) {
        throw ErrorHandler.notFound("User not found");
      }

      await user.update({ isVerified: false });

      return res.status(200).json({
        status: true,
        message: "User suspended successfully",
        data: {
          id: user.id,
          email: user.email,
          isVerified: user.isVerified,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async activateUser(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);

      if (!user) {
        throw ErrorHandler.notFound("User not found");
      }

      await user.update({ isVerified: true });

      return res.status(200).json({
        status: true,
        message: "User activated successfully",
        data: {
          id: user.id,
          email: user.email,
          isVerified: user.isVerified,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);

      if (!user) {
        throw ErrorHandler.notFound("User not found");
      }

      await user.destroy();

      return res.status(200).json({
        status: true,
        message: "User deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async getSellerStats(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const seller = await User.findByPk(id);

      if (!seller) {
        throw ErrorHandler.notFound("Seller not found");
      }

      if (seller.role !== "SELLER") {
        throw ErrorHandler.badRequest("User is not a seller");
      }

      const totalProducts = await Product.count({
        where: { sellerId: id },
      });

      const publishedProducts = await Product.count({
        where: { sellerId: id, status: "PUBLISHED" },
      });

      const orders = await Order.findAll({
        where: { sellerId: id },
      });

      const totalOrders = orders.length;

      const paidOrders = orders.filter((order) => order.status === "PAID");

      const totalRevenue = paidOrders.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      );

      return res.status(200).json({
        status: true,
        message: "Seller stats retrieved successfully",
        data: {
          seller: {
            id: seller.id,
            email: seller.email,
            firstName: seller.firstName,
            lastName: seller.lastName,
            isVerified: seller.isVerified,
          },
          stats: {
            totalProducts,
            publishedProducts,
            totalOrders,
            paidOrders: paidOrders.length,
            totalRevenue,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminUserController();
