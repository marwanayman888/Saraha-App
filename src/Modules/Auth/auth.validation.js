import Joi from "joi";
import { rolesType } from "../../middleware/auth.middleware.js";
import { generalFields } from "../../middleware/validation.middleware.js";

export const registerSchema = Joi.object({
  userName: generalFields.userName.required(),
  email: generalFields.email.required(),
  password: generalFields.password.required(),
  confirmPassword: generalFields.confirmPassword.required(),
  gender: generalFields.gender.required(),
  phoneNumber: generalFields.phoneNumber.required(),
  role: generalFields.role.valid(rolesType.admin, rolesType.user),
}).required();

export const loginSchema = Joi.object({
  email: generalFields.email.required(),
  password: generalFields.password.min(8).required(),
}).required();
