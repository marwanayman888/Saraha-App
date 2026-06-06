import CryptoJS from "crypto-js";
import { decrypt, encrypt } from "../../utils/encryption/encryption.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import { UserModel } from "../../DB/models/user.model.js";
import { compare, hash } from "../../utils/hashing/hash.js";
import { sendOTPByEmail, verifyOTP } from "../../utils/otp.js";

export const getUser = asyncHandler(async (req, res, next) => {
  try {
    const { user } = req;
    user.phoneNumber = decrypt({
      encrypted: user.phoneNumber,
      signature: process.env.ENCRYPTION_SECRET,
    });
    return res
      .status(200)
      .json({ success: true, message: "User Profile", results: user });
  } catch (error) {
    // return res
    //   .status(500)
    //   .json({ success: false, error: error.message, stack: error.stack });
    return next(error);
  }
});

export const getProfile = async (req, res, next) => {
  try {
    const { user } = req;
    user.phoneNumber = CryptoJS.AES.decrypt(
      user.phoneNumber,
      process.env.ENCRYPTION_SECRET
    ).toString(CryptoJS.enc.Utf8);
    return res
      .status(200)
      .json({ success: true, message: "Done", results: user });
  } catch (error) {
    // return res
    //   .status(500)
    //   .json({ success: false, error: error.message, stack: error.stack });
    return next(error);
  }
};

export const updateProfile = asyncHandler(async (req, res, next) => {
  try {
    if (req.body.phoneNumber) {
      req.body.phoneNumber = encrypt({
        plainText: req.body.phoneNumber,
        signature: process.env.ENCRYPTION_SECRET,
      });
    }
    const updateUser = await UserModel.findByIdAndUpdate(
      req.user._id,
      { ...req.body },
      { new: true, runValidators: true }
    );
    return res.status(200).json({
      success: true,
      message: "User Profile Updated",
      results: { user: updateUser },
    });
  } catch (error) {
    return next(error);
  }
});

export const changePassword = asyncHandler(async (req, res, next) => {
  try {
    const { user } = req;
    const { oldPassword, newPassword } = req.body;

    // Compare the old password
    const isPasswordValid = compare({
      plainText: oldPassword,
      hashedPassword: user.password,
    });

    if (!isPasswordValid) {
      return next({ message: "Old password is incorrect", statusCode: 400 });
    }

    // Hash the new password
    const hashedPassword = hash({ plainText: newPassword });

    // Update the user's password
    const updatedUser = await UserModel.findByIdAndUpdate(
      user._id,
      { password: hashedPassword, changedAt: Date.now() },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
      results: { user: updatedUser },
    });
  } catch (error) {
    return next(error);
  }
});

export const forgotPassword = asyncHandler(async (req, res, next) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    // Validate new password and confirm password
    if (newPassword !== confirmPassword) {
      return next({ message: "Passwords do not match", statusCode: 400 });
    }

    // Find the user by email
    const user = await UserModel.findOne({ email });
    if (!user) {
      return next({ message: "User not found", statusCode: 404 });
    }

    // Verify OTP
    const isOTPValid = await verifyOTP(email, otp);
    if (!isOTPValid) {
      return next({ message: "Invalid OTP", statusCode: 400 });
    }

    // Hash the new password
    const hashedPassword = hash({ plainText: newPassword });

    // Update the user's password
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    return next(error);
  }
});

// export const deactivateAccount = asyncHandler(async (req, res, next) => {
//   try {
//     const user = await UserModel.findById(req.user._id);
//     if (user.isDeleted) {
//       return next({
//         message: "Account is already deactivated",
//         statusCode: 400,
//       });
//     }

//     const updatedUser = await UserModel.findByIdAndUpdate(
//       req.user._id,
//       { isDeleted: true, changedAt: Date.now() },
//       { new: true, runValidators: true }
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Account deactivated successfully",
//       results: { user: updatedUser },
//     });
//   } catch (error) {
//     return next(error);
//   }
// });

export const deactivateAccount = asyncHandler(async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.user._id);
    if (user.isDeleted) {
      return next({
        message: "Account is already deactivated",
        statusCode: 400,
      });
    }

    // Send deactivation confirmation email
    await sendDeactivationEmail(user.email);

    return res.status(200).json({
      success: true,
      message: "Deactivation email sent successfully",
    });
  } catch (error) {
    return next(error);
  }
});
