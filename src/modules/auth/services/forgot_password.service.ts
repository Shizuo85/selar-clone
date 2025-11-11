import otpGenerator from "otp-generator";
import bcrypt from "bcrypt";

import {
  generateResetJwtToken,
  generatePasswordToken,
} from "../../../utils/security/token.service";
import { User } from "../../user/models/User";
import {
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} from "../../mailer/emailUtils";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class ForgotPasswordService {
  async forgotPassword(data: any) {
    const user = await User.findOne({ where: { email: data.email } });
    if (!user) {
      throw ErrorHandler.badRequest("Account not found");
    }

    if (!user.isVerified) {
      throw ErrorHandler.badRequest("Account not verified");
    }

    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
    });

    const token = generateResetJwtToken(user.id);

    await user.update({
      resetCode: await bcrypt.hash(otp, 12),
      resetExp: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    });

    const fullname = `${user.firstName} ${user.lastName}`;
    sendPasswordResetEmail(data.email, fullname, otp);

    return {
      message: `Password reset code has been sent to ${data.email}`,
      data: { email: data.email, token },
    };
  }

  async verifyResetCode(data: any) {
    const user = await User.findByPk(data.user);
    if (!user) {
      const err: any = new Error("Account not found");
      err.status = 400;
      throw err;
    }

    if (!user.resetCode || !user.resetExp) {
      const err: any = new Error("No reset code found");
      err.status = 400;
      throw err;
    }

    const codeMatch = await bcrypt.compare(`${data.otp}`, user.resetCode);

    if (!codeMatch || user.resetExp < new Date()) {
      const err: any = new Error("Invalid or expired reset code");
      err.status = 400;
      throw err;
    }

    const changePasswordToken = generatePasswordToken(user.id);

    return {
      message: "Reset code verified successfully",
      data: {
        verified: true,
        token: changePasswordToken,
      },
    };
  }

  async resetPassword(data: any) {
    const user = await User.findByPk(data.user);
    if (!user) {
      const err: any = new Error("Account not found");
      err.status = 400;
      throw err;
    }

    if (!user.resetCode || !user.resetExp) {
      const err: any = new Error("No reset code found");
      err.status = 400;
      throw err;
    }

    if (user.resetExp < new Date()) {
      const err: any = new Error("Reset code has expired");
      err.status = 400;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 12);
    await user.update({
      password: hashedPassword,
      resetCode: undefined,
      resetExp: undefined,
    });

    // Send password changed notification email (fire-and-forget)
    const fullname = `${user.firstName} ${user.lastName}`;
    sendPasswordChangedEmail(user.email, fullname);

    return {
      message: "Password reset successfully",
    };
  }
}

export default new ForgotPasswordService();
