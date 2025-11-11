import Joi from "joi";

export const updateUserRoleSchema = Joi.object({
  role: Joi.string().valid("CUSTOMER", "SELLER", "ADMIN").required().messages({
    "any.required": "Role is required",
    "any.only": "Role must be one of: CUSTOMER, SELLER, ADMIN",
  }),
});
