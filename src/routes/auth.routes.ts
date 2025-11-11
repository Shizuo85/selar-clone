import { Router } from "express";

import signupController from "../modules/auth/controllers/signup.controller";
import signupMiddleware from "../modules/auth/middleware/signup.middleware";

import loginController from "../modules/auth/controllers/login.controller";
import loginMiddleware from "../modules/auth/middleware/login.middleware";

import verificationController from "../modules/auth/controllers/verification.controller";
import verificationMiddleware from "../modules/auth/middleware/verification.middleware";

import forgotPasswordMiddleware from "../modules/auth/middleware/forgot_password.middleware";
import forgotPasswordController from "../modules/auth/controllers/forgot_password.controller";

const authRouter = Router();

// User Registration
authRouter.post(
  "/signup",
  signupMiddleware.emailSignup,
  signupController.emailSignup
);

// User Login
authRouter.post(
  "/login",
  loginMiddleware.emailLogin,
  loginController.emailLogin
);

// Email Verification
authRouter.post(
  "/verify-code",
  verificationMiddleware.verificationAuth,
  verificationMiddleware.verifyCode,
  verificationController.verifyCode
);

authRouter.post(
  "/resend-code",
  verificationMiddleware.resendCode,
  verificationController.resendCode
);

// Password Reset Flow
authRouter.post(
  "/forgot-password",
  forgotPasswordMiddleware.forgotPassword,
  forgotPasswordController.forgotPassword
);

authRouter.post(
  "/verify-reset-code",
  forgotPasswordMiddleware.authenticateReset,
  forgotPasswordMiddleware.verifyResetCode,
  forgotPasswordController.verifyResetCode
);

authRouter.post(
  "/reset-password",
  forgotPasswordMiddleware.authenticatePasswordChange,
  forgotPasswordMiddleware.resetPassword,
  forgotPasswordController.resetPassword
);

export default authRouter;
