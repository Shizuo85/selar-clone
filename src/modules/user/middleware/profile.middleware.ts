import { Request, Response, NextFunction } from "express";
import profileSchema from "../schemas/profile.schema";

class ProfileMiddleware {
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      req.body = await profileSchema.updateProfile.validateAsync(req.body);
      return next();
    } catch (err: any) {
      err.status = 422;
      return next(err);
    }
  }
}

export default new ProfileMiddleware();
