import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import authMiddleware from "../../auth/middleware/auth.middleware";

class AdminMiddleware {
  async authenticate(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      await authMiddleware.authenticate(req, res, async (error?: any) => {
        if (error) {
          return next(error);
        }

        await authMiddleware.requireRole(["ADMIN"])(req, res, next);
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminMiddleware();
