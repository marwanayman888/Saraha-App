import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const updateProfileSchema = joi
  .object({
    userName: generalFields.userName,
    email: generalFields.email,
    password: generalFields.password,
    gender: generalFields.gender,
    phoneNumber: generalFields.phoneNumber,
    role: generalFields.role,
  })
  .required();

export const changePasswordSchema = joi
  .object({
    oldPassword: generalFields.password.required(),
    newPassword: generalFields.password.not(joi.ref("oldPassword")).required(),
    confirmPassword: generalFields.confirmPassword.required(),
  })
  .required();

export const forgotPasswordSchema = joi.object({
  email: joi.string().email().required(),
  otp: joi.string().length(6).required(), // OTP must be 6 digits
  newPassword: joi.string().required(),
  confirmPassword: joi.string().valid(joi.ref("newPassword")).required(),
});

export const sendOTPSchema = joi.object({
  email: joi.string().email().required(),
});

export const deactivateByEmailSchema = joi.object({
  email: joi.string().email().required(),
});
