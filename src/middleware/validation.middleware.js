import { Types } from "mongoose";
import Joi from "joi";
import { rolesType } from "./auth.middleware.js";
export const validation = (schema) => {
  return (req, res, next) => {
    const data = { ...req.body, ...req.params, ...req.query };
    const results = schema.validate(data, { abortEarly: false });
    if (results.error) {
      const errorMessages = results.error.details.map((obj) => obj.message);
      return next(new Error(errorMessages, { cause: 400 }));
    }
    return next();
  };
};

export const isValidObjectId = (value, helper) => {
  if (Types.ObjectId.isValid(value)) {
    return true;
  }
  return helper.message("receiver must be a valid ObjectId");
};

export const generalFields = {
  userName: Joi.string().min(3).max(20),
  //   age: Joi.number().min(18).max(80).required(),
  email: Joi.string().email(),
  password: Joi.string().min(8),
  confirmPassword: Joi.string().min(8),
  gender: Joi.string().valid("male", "female"),
  phoneNumber: Joi.string(),
  role: Joi.string().valid(rolesType.admin, rolesType.user),
};
