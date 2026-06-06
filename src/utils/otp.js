import nodemailer from "nodemailer";
import { OTPModel } from "../DB/models/otp.model.js"; // Model to store OTPs

// Generate a random OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
};

// Send OTP to the user's email
export const sendOTPByEmail = async (email) => {
  if (!email || typeof email !== "string") {
    throw new Error("Email must be a valid string");
  }

  const otp = generateOTP();

  // Store OTP in the database
  await OTPModel.create({ email, otp });

  // Send OTP via email
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER, // Your email
      pass: process.env.EMAIL_PASS, // Your email password
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "OTP for Password Reset",
    text: `Your OTP for password reset is: ${otp}`,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    throw new Error("Failed to send OTP email");
  }
};

// Verify OTP
export const verifyOTP = async (email, otp) => {
  const otpRecord = await OTPModel.findOne({ email, otp });
  if (!otpRecord) {
    return false; // OTP is invalid
  }

  // Delete the OTP record after verification
  await OTPModel.deleteOne({ email, otp });
  return true; // OTP is valid
};

export const sendDeactivationEmail = async (email) => {
  if (!email || typeof email !== "string") {
    throw new Error("Email must be a valid string");
  }

  // Send deactivation confirmation email
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Account Deactivation Confirmation",
    text: `Click the link below to confirm account deactivation: 
           http://yourdomain.com/confirmDeactivation?email=${email}`,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    throw new Error("Failed to send deactivation email");
  }
};
