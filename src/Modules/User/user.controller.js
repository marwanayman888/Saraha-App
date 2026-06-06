import { Router } from "express";
import * as userService from "./user.service.js";
import * as userValidation from "./user.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import { UserModel } from "../../DB/models/user.model.js";
import { authMiddleware, allowTo } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import { sendOTPByEmail, sendDeactivationEmail } from "../../utils/otp.js";

const router = Router();

//get single user
router.get(
  "/profile",
  authMiddleware,
  allowTo(["user"]),
  userService.getProfile
);

//get all users

//update profile
router.patch(
  "/",
  authMiddleware,
  allowTo(["user", "admin"]),
  validation(userValidation.updateProfileSchema),
  userService.updateProfile
);

//change password
router.patch(
  "/changePassword",
  authMiddleware,
  allowTo(["user", "admin"]),
  validation(userValidation.changePasswordSchema),
  userService.changePassword
);

//forgot password

// Route to send OTP to the user's email
router.post(
  "/sendOTP",
  validation(userValidation.sendOTPSchema),
  asyncHandler(async (req, res, next) => {
    const { email } = req.body; // Extract email from the request body

    // Check if the user exists
    const user = await UserModel.findOne({ email });
    if (!user) {
      return next({ message: "User not found", statusCode: 404 });
    }

    // Send OTP to the user's email
    await sendOTPByEmail(email);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  })
);

// Route to reset password
router.patch(
  "/forgotPassword",
  validation(userValidation.forgotPasswordSchema),
  asyncHandler(userService.forgotPassword)
);

//deactivate account  //soft delete

router.delete(
  "/",
  authMiddleware,
  allowTo(["user", "admin"]),
  userService.deactivateAccount
);
export default router;

//deactivate account by email
router.post(
  "/deactivateByEmail",
  validation(userValidation.deactivateByEmailSchema),
  asyncHandler(async (req, res, next) => {
    const { email } = req.body;

    // Find the user by email
    const user = await UserModel.findOne({ email });
    if (!user) {
      return next({ message: "User not found", statusCode: 404 });
    }

    // Send deactivation confirmation email
    await sendDeactivationEmail(email);

    return res.status(200).json({
      success: true,
      message: "Deactivation email sent successfully",
    });
  })
);

// Route to confirm account deactivation
router.get(
  "/confirmDeactivation",
  asyncHandler(async (req, res, next) => {
    const { email } = req.query;

    // Find the user by email
    const user = await UserModel.findOne({ email });
    if (!user) {
      return next({ message: "User not found", statusCode: 404 });
    }

    // Deactivate the account
    const updatedUser = await UserModel.findByIdAndUpdate(
      user._id,
      { isDeleted: true, changedAt: Date.now() },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Account deactivated successfully",
      results: { user: updatedUser },
    });
  })
);
