import Joi from "joi";
import { OrderStatus } from "../models/Order";

export const orderQuerySchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(OrderStatus))
    .optional()
    .messages({
      "any.only": `Status must be one of: ${Object.values(OrderStatus).join(
        ", "
      )}`,
    }),
  productId: Joi.string().uuid().optional().messages({
    "string.uuid": "Product ID must be a valid UUID",
  }),
  customerId: Joi.string().uuid().optional().messages({
    "string.uuid": "Customer ID must be a valid UUID",
  }),
  startDate: Joi.date().iso().optional().messages({
    "date.format": "Start date must be a valid ISO date",
  }),
  endDate: Joi.date().iso().min(Joi.ref("startDate")).optional().messages({
    "date.format": "End date must be a valid ISO date",
    "date.min": "End date must be after start date",
  }),
  sortBy: Joi.string()
    .valid("createdAt", "updatedAt", "amount", "paidAt")
    .default("createdAt")
    .optional(),
  order: Joi.string()
    .valid("asc", "desc", "ASC", "DESC")
    .default("DESC")
    .uppercase()
    .optional(),
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(100).default(20).optional(),
});
