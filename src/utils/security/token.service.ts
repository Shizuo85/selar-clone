import jwt from "jsonwebtoken";
import { encrypt } from "../security/aes.service";

export function generateJwtToken(
  userId: any,
  action: string,
  expiresIn: number
) {
  return encrypt(
    jwt.sign(
      {
        user: userId,
        action,
      },
      process.env.JWT_SECRET!,
      { expiresIn: expiresIn }
    )
  );
}

export function generateVerifyJwtToken(userId: any) {
  return generateJwtToken(userId, "verify_jwt", 900);
}

export function generatePinJwtToken(userId: any) {
  return generateJwtToken(userId, "pin_jwt", 864000);
}

export function generateProfileJwtToken(userId: any) {
  return generateJwtToken(userId, "profile_jwt", 864000);
}

export function generatePasswordToken(userId: any) {
  return generateJwtToken(userId, "password_jwt", 864000);
}

export function generateLoginJwtToken(userId: any) {
  return generateJwtToken(userId, "login_jwt", 864000);
}

export function generateAdminJwtToken(userId: any) {
  return generateJwtToken(userId, "admin_jwt", 864000);
}

export function generateRefreshJwtToken(userId: any) {
  return generateJwtToken(userId, "refresh_jwt", 864000);
}

export function generateResetJwtToken(userId: any) {
  return generateJwtToken(userId, "reset_jwt", 900);
}
