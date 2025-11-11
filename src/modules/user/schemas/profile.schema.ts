import Joi from "joi";

class ProfileSchema {
  updateProfile = Joi.object({
    firstName: Joi.string().trim().optional(),
    lastName: Joi.string().trim().optional(),
  });
}

export default new ProfileSchema();
