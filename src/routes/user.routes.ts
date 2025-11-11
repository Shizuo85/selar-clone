import { Router } from "express";
import profileController from "../modules/user/controllers/profile.controller";
import profileMiddleware from "../modules/user/middleware/profile.middleware";
import authMiddleware from "../modules/auth/middleware/auth.middleware";

const profileRouter = Router();

profileRouter.get(
  "/profile",
  authMiddleware.authenticate,
  profileController.getProfile
);

profileRouter.put(
  "/profile",
  authMiddleware.authenticate,
  profileMiddleware.updateProfile,
  profileController.updateProfile
);

export default profileRouter;
