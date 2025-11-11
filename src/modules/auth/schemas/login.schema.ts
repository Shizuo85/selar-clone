import Joi from "joi";
import { normalizeEmail } from "validator";

class LoginSchema {
  emailLogin = Joi.object({
    email: Joi.string()
      .trim()
      .email()
      .required()
      .custom((value) => {
        return normalizeEmail(value);
      }, "Custom normalization"),
    password: Joi.string().trim().required().messages({
      "any.required": "Password is required",
      "string.empty": "Password cannot be empty",
    }),
    ip: Joi.string().optional().allow(""),
  });
}

export default new LoginSchema();
