import { Request, Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import forgotPasswordService from "../services/forgot_password.service";

class ForgotPasswordController {
  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await forgotPasswordService.forgotPassword(req.body);
      return res.status(200).json(user);
    } catch (err) {
      return next(err);
    }
  }

  async verifyResetCode(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const user = await forgotPasswordService.verifyResetCode({
        ...req.body,
        user: req.user,
      });
      return res.status(200).json(user);
    } catch (err) {
      return next(err);
    }
  }

  async resetPassword(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const user = await forgotPasswordService.resetPassword({
        ...req.body,
        user: req.user,
      });
      return res.status(200).json(user);
    } catch (err) {
      return next(err);
    }
  }
}

export default new ForgotPasswordController();
