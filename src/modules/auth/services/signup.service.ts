import otpGenerator from "otp-generator";
import bcrypt from "bcrypt";

import { generateVerifyJwtToken } from "../../../utils/security/token.service";
import { User } from "../../user/models/User";
import { sendVerificationEmail } from "../../mailer/emailUtils";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class SignupService {
  async emailSignup(data: any) {
    const existingUser = await User.findOne({ where: { email: data.email } });

    if (existingUser) {
      if (existingUser.isGuest) {
        const isAdmin = data.role === "ADMIN";
        const otp = otpGenerator.generate(6, {
          upperCaseAlphabets: false,
          specialChars: false,
          lowerCaseAlphabets: false,
        });

        await existingUser.update({
          firstName: data.first_name,
          lastName: data.last_name,
          role: data.role || "CUSTOMER",
          password: await bcrypt.hash(data.password, 12),
          verificationCode: isAdmin ? undefined : await bcrypt.hash(otp, 12),
          verificationExp: isAdmin
            ? undefined
            : new Date(Date.now() + 15 * 60 * 1000),
          isGuest: false,
          isVerified: isAdmin ? true : false,
        });

        const token = generateVerifyJwtToken(existingUser.id);

        if (!isAdmin) {
          const fullname = `${existingUser.firstName} ${existingUser.lastName}`;
          sendVerificationEmail(data.email, fullname, otp);
        }

        return {
          message: isAdmin
            ? "Admin account upgraded successfully"
            : `Account upgraded successfully! Verification code has been sent to ${data.email}`,
          data: { email: data.email, token },
        };
      }

      throw ErrorHandler.conflict("An account with this email already exists");
    }

    const isAdmin = data.role === "ADMIN";
    const otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      specialChars: false,
      lowerCaseAlphabets: false,
    });

    const newUser = await User.create({
      email: data.email,
      firstName: data.first_name,
      lastName: data.last_name,
      role: data.role || "CUSTOMER",
      password: await bcrypt.hash(data.password, 12),
      verificationCode: isAdmin ? undefined : await bcrypt.hash(otp, 12),
      verificationExp: isAdmin
        ? undefined
        : new Date(Date.now() + 15 * 60 * 1000),
      isGuest: false,
      isVerified: isAdmin ? true : false,
    });

    const token = generateVerifyJwtToken(newUser.id);

    if (!isAdmin) {
      const fullname = `${newUser.firstName} ${newUser.lastName}`;
      sendVerificationEmail(data.email, fullname, otp);
    }

    return {
      message: isAdmin
        ? "Admin account created successfully"
        : `Account created, verification code has been sent to ${data.email}`,
      data: { email: data.email, token },
    };
  }
}

export default new SignupService();
