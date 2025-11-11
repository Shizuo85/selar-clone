import Joi from "joi";

export const updateProductStatusSchema = Joi.object({
  status: Joi.string().valid("DRAFT", "PUBLISHED").required().messages({
    "any.required": "Status is required",
    "any.only": "Status must be either DRAFT or PUBLISHED",
  }),
});
