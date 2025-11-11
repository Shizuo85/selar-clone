import Joi from "joi";

export const marketplaceQuerySchema = Joi.object({
  search: Joi.string().trim().optional(),
  categoryId: Joi.string().uuid().optional(),
  productType: Joi.string()
    .valid(
      "ebook",
      "course",
      "template",
      "software",
      "music",
      "video-content",
      "graphics",
      "other"
    )
    .optional(),
  minPrice: Joi.number().min(0).optional(),
  maxPrice: Joi.number().min(0).optional(),
  sellerId: Joi.string().uuid().optional(),
  sort: Joi.string()
    .valid("createdAt", "updatedAt", "price", "title")
    .default("createdAt")
    .optional(),
  order: Joi.string()
    .valid("asc", "desc", "ASC", "DESC")
    .default("DESC")
    .uppercase()
    .optional(),
  page: Joi.number().integer().min(1).default(1).optional(),
  limit: Joi.number().integer().min(1).max(100).default(20).optional(),
}).custom((value, helpers) => {
  if (
    value.minPrice !== undefined &&
    value.maxPrice !== undefined &&
    value.minPrice > value.maxPrice
  ) {
    return helpers.error("any.invalid", {
      message: "minPrice cannot be greater than maxPrice",
    });
  }
  return value;
});
