import otpGenerator from "otp-generator";
import bcrypt from "bcrypt";

import { User } from "../../user/models/User";
import {
  sendVerificationEmail,
  sendLoginNotificationEmail,
} from "../../mailer/emailUtils";
import {
  generateVerifyJwtToken,
  generateLoginJwtToken,
  generateRefreshJwtToken,
} from "../../../utils/security/token.service";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class LoginService {
  async emailLogin(data: any) {
    const user = await User.findOne({
      where: { email: data.email },
      attributes: [
        "id",
        "email",
        "password",
        "isVerified",
        "isGuest",
        "firstName",
      ],
    });

    if (!user) {
      throw ErrorHandler.badRequest("This account does not exist");
    }

    // Prevent guest users from logging in
    if (user.isGuest) {
      throw ErrorHandler.badRequest(
        "This email was used for a guest purchase. Please create an account to continue."
      );
    }

    const passwordMatch = await bcrypt.compare(data.password, user.password);
    if (!passwordMatch) {
      throw ErrorHandler.badRequest("Incorrect Email or Password");
    }

    if (!user.isVerified) {
      const otp = otpGenerator.generate(6, {
        upperCaseAlphabets: false,
        specialChars: false,
        lowerCaseAlphabets: false,
      });

      const hashedOtp = await bcrypt.hash(otp, 12);
      await user.update({
        verificationCode: hashedOtp,
        verificationExp: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      });

      const token = generateVerifyJwtToken(user.id);

      const fullname = `${user.firstName || "User"}`;
      sendVerificationEmail(data.email, fullname, otp);

      return {
        message: `Your account is unverified. A verification code has been sent to ${data.email}`,
        data: { email: data.email, token },
      };
    } else {
      const accessToken = generateLoginJwtToken(user.id);
      const refreshToken = generateRefreshJwtToken(user.id);

      const fullname = `${user.firstName || "User"}`;
      sendLoginNotificationEmail(data.email, fullname, data.ip);

      return {
        message: "Login Successful",
        data: {
          access_token: accessToken,
          refresh_token: refreshToken,
        },
      };
    }
  }
}

export default new LoginService();
