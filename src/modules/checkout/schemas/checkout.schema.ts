import Joi from "joi";

export const checkoutSchema = Joi.object({
  productId: Joi.string().uuid().required().messages({
    "string.uuid": "Product ID must be a valid UUID",
    "any.required": "Product ID is required",
  }),
  customerId: Joi.string().uuid().optional().messages({
    "string.uuid": "Customer ID must be a valid UUID",
  }),
  customerName: Joi.string().trim().min(2).max(100).required().messages({
    "string.min": "Customer name must be at least 2 characters",
    "string.max": "Customer name must not exceed 100 characters",
    "any.required": "Customer name is required",
  }),
  customerEmail: Joi.string().email().trim().required().messages({
    "string.email": "Please provide a valid email address",
    "any.required": "Customer email is required",
  }),
  customerPhone: Joi.string()
    .trim()
    .pattern(/^[0-9+\-\s()]+$/)
    .optional()
    .messages({
      "string.pattern.base": "Please provide a valid phone number",
    }),
  metadata: Joi.object().optional(),
});
