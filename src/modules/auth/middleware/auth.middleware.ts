import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import CustomRequest from "../../../lib/custom.request";
import { decrypt } from "../../../utils/security/aes.service";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { User } from "../../../database/models";

class AuthMiddleware {
  async authenticate(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const authHeader = req.get("Authorization");
      const token = authHeader?.split(" ")[1];

      if (!token) {
        throw ErrorHandler.unauthorized("Access token required");
      }

      const payload: any = jwt.verify(decrypt(token), process.env.JWT_SECRET!);

      if (payload?.action !== "login_jwt") {
        throw ErrorHandler.unauthorized("Invalid token type");
      }

      req.user = payload?.user;
      req.email = payload?.email;

      return next();
    } catch (err: any) {
      if (err.name === "JsonWebTokenError") {
        return next(ErrorHandler.unauthorized("Invalid token"));
      }
      if (err.name === "TokenExpiredError") {
        return next(ErrorHandler.unauthorized("Token expired"));
      }
      return next(err);
    }
  }

  async requireVerified(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw ErrorHandler.unauthorized("Authentication required");
      }

      // Fetch user from database to check verification status
      const user = await User.findByPk(req.user);

      if (!user) {
        throw ErrorHandler.unauthorized("User not found");
      }

      if (!user.isVerified) {
        throw ErrorHandler.forbidden("Please verify your email address first");
      }

      return next();
    } catch (err) {
      return next(err);
    }
  }

  requireRole(roles: string[]) {
    return async (req: CustomRequest, res: Response, next: NextFunction) => {
      try {
        if (!req.user) {
          throw ErrorHandler.unauthorized("Authentication required");
        }

        // Fetch user from database to check role
        const user = await User.findByPk(req.user);

        if (!user) {
          throw ErrorHandler.unauthorized("User not found");
        }

        if (!roles.includes(user.role)) {
          throw ErrorHandler.forbidden(
            `Access denied. Required roles: ${roles.join(", ")}`
          );
        }

        return next();
      } catch (err) {
        return next(err);
      }
    };
  }
}

export default new AuthMiddleware();
