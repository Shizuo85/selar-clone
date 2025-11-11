import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import profileService from "../services/profile.service";

class ProfileController {
  async getProfile(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const result = await profileService.getProfile(req.user!);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async updateProfile(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const result = await profileService.updateProfile(req.user!, req.body);
      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }
}

export default new ProfileController();
