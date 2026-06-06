import { EventEmitter } from "events";
import { signUp } from "./generateHtml.js";
import { subject } from "./sendEmail.js";
import { generateEmailTemplate } from "./generateHtml.js";
import jwt from "jsonwebtoken";
import { sendEmail } from "./sendEmail.js";
import { generateToken } from "../tokens/token.js";
import { sign } from "crypto";

export const emailEmitter = new EventEmitter();
emailEmitter.on("sendEmail", async (email, userName) => {
  const token = generateToken({
    payload: { email },
    signature: process.env.TOKEN_SECRET_EMAIL,
  });
  // jwt.sign({ email }, process.env.TOKEN_SECRET_EMAIL);
  const link = `http://localhost:3000/auth/activate_account/${token}`;
  const isSent = await sendEmail({
    to: email,
    subject: subject.register,
    html: signUp(link, userName),
  });
  // email, // recipient's email
  // subject.register, // subject
  // generateEmailTemplate(
  //   userName,
  //   "Activate Your Account",
  //   "Welcome to our service! Please activate your account using the button below.",
  //   "If you did not request this email, you can safely ignore it.",
  //   link
  // ) // HTML content
});
