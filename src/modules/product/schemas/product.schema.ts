import Joi from "joi";

class ProductSchema {
  createProduct = Joi.object({
    title: Joi.string().trim().min(3).max(255).required().messages({
      "string.min": "Product title must be at least 3 characters",
      "string.max": "Product title cannot exceed 255 characters",
      "any.required": "Product title is required",
    }),
    description: Joi.string().trim().optional().allow(""),
    price: Joi.number().min(0).required().messages({
      "number.min": "Price cannot be negative",
      "any.required": "Price is required",
    }),
    categoryId: Joi.string().uuid().optional().messages({
      "string.uuid": "Invalid category ID format",
    }),
    productType: Joi.string()
      .trim()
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
      .optional()
      .messages({
        "any.only":
          "Invalid product type. Must be one of: ebook, course, template, software, music, video-content, graphics, other",
      }),
  });

  updateProduct = Joi.object({
    title: Joi.string().trim().min(3).max(255).optional().messages({
      "string.min": "Product title must be at least 3 characters",
      "string.max": "Product title cannot exceed 255 characters",
    }),
    description: Joi.string().trim().optional().allow(""),
    price: Joi.number().min(0).optional().messages({
      "number.min": "Price cannot be negative",
    }),
    categoryId: Joi.string().uuid().optional().messages({
      "string.uuid": "Invalid category ID format",
    }),
    productType: Joi.string()
      .trim()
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
      .optional()
      .messages({
        "any.only":
          "Invalid product type. Must be one of: ebook, course, template, software, music, video-content, graphics, other",
      }),
  });
}

export default new ProductSchema();
