import Joi from "joi";

class CategorySchema {
  createCategory = Joi.object({
    name: Joi.string().trim().required(),
    description: Joi.string().trim().optional().allow(""),
  });

  updateCategory = Joi.object({
    name: Joi.string().trim().optional(),
    description: Joi.string().trim().optional().allow(""),
  });
}

export default new CategorySchema();
