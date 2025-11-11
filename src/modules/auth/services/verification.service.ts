import otpGenerator from "otp-generator";
import bcrypt from "bcrypt";

import {
  generateLoginJwtToken,
  generateRefreshJwtToken,
  generateVerifyJwtToken,
} from "../../../utils/security/token.service";
import { User } from "../../user/models/User";
import {
  sendWelcomeEmail,
  sendVerificationEmail,
} from "../../mailer/emailUtils";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class VerificationService {
  async verifyCode(data: any) {
    const user = await User.findByPk(data.user);
    if (!user) {
      throw ErrorHandler.badRequest("Account not found");
    }
    if (user.isVerified) {
      throw ErrorHandler.badRequest("Account has been verified already");
    }

    if (!user.verificationCode || !user.verificationExp) {
      throw ErrorHandler.badRequest("No verification code found");
    }

    const codeMatch = await bcrypt.compare(
      `${data.code}`,
      user.verificationCode
    );

    if (!codeMatch || user.verificationExp < new Date()) {
      throw ErrorHandler.badRequest("Invalid or expired token");
    }

    await user.update({
      isVerified: true,
      verificationCode: undefined,
      verificationExp: undefined,
    });

    const accessToken = generateLoginJwtToken(user.id);
    const refreshToken = generateRefreshJwtToken(user.id);

    // Send welcome email (fire-and-forget)
    const fullname = `${user.firstName} ${user.lastName}`;
    sendWelcomeEmail(user.email, fullname);

    return {
      message: "Account verified successfully",
      data: {
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    };
  }

  async resendCode(data: any) {
    const user = await User.findOne({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw ErrorHandler.badRequest("Account not found");
    }

    if (user.isVerified) {
      throw ErrorHandler.badRequest("Account has been verified already");
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
    });

    const token = generateVerifyJwtToken(user.id);

    await user.update({
      verificationCode: await bcrypt.hash(otp, 12),
      verificationExp: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    });

    const fullname = `${user.firstName} ${user.lastName}`;
    sendVerificationEmail(data.email, fullname, otp);

    return {
      message: `Verification code has been resent to ${data.email}`,
      data: { email: data.email, token },
    };
  }
}

export default new VerificationService();
