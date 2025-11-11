import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import { updateUserRoleSchema } from "../schemas/user.schema";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class AdminUserMiddleware {
  async updateUserRole(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const { error } = updateUserRoleSchema.validate(req.body);

      if (error) {
        throw ErrorHandler.badRequest(error.details[0].message);
      }

      next();
    } catch (err) {
      next(err);
    }
  }
}

export default new AdminUserMiddleware();
