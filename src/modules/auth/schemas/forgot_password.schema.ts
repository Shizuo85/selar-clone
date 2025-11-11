import Joi from "joi";
import validator, { normalizeEmail } from "validator";

class ForgotPasswordSchema {
  forgotPassword = Joi.object({
    email: Joi.string()
      .trim()
      .email()
      .required()
      .custom((value) => {
        return normalizeEmail(value);
      }, "Custom normalization"),
  });

  forgotPasswordVerify = Joi.object({
    otp: Joi.string().trim().required(),
  });

  resetPassword = Joi.object({
    newPassword: Joi.string()
      .trim()
      .required()
      .min(8)
      .custom((value, helpers) => {
        if (
          !validator.isStrongPassword(value, {
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
          })
        ) {
          return helpers.error("password.weak", {
            message:
              "Password must contain uppercase letter, lowercase letter, number, and special character",
          });
        }
        return value;
      }, "Password Validation")
      .messages({
        "password.weak":
          "Password must contain uppercase letter, lowercase letter, number, and special character",
        "string.min": "Password must be at least 8 characters long",
        "any.required": "Password is required",
      }),
    confirmPassword: Joi.string()
      .trim()
      .required()
      .valid(Joi.ref("newPassword"))
      .messages({ "any.only": "Passwords do not match" }),
  });
}

export default new ForgotPasswordSchema();
