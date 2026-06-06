import { UserModel } from "../../DB/models/user.model.js";
import { rolesType } from "../../middleware/auth.middleware.js";
import { emailEmitter } from "../../utils/email/emailEvents.js";
import { hash, compare } from "../../utils/hashing/hash.js";
import { encrypt } from "../../utils/encryption/encryption.js";
import { generateToken, verifyToken } from "../../utils/tokens/token.js";

export const register = async (req, res, next) => {
  // const { userName, email, password, gender, phoneNumber, role } = req.body;

  const { email, password, confirmPassword, phoneNumber } = req.body;

  if (password !== confirmPassword) {
    // return res
    //   .status(400)
    //   .json({ success: false, message: "passwords do not match" });
    return next(new Error("passwords do not match", { cause: 400 }));
  }

  const checkUser = await UserModel.findOne({ email });
  if (checkUser) {
    // return res
    //   .status(409)
    //   .json({ success: true, message: "user already exists" });
    return next(new Error("user already exists", { cause: 409 }));
  }

  //bcrypt
  const hashedPassword = hash({
    plainText: password,
    saltRound: process.env.SALT,
  });

  //crypto
  const encryptPhone = encrypt({
    plainText: phoneNumber,
    signature: process.env.ENCRYPTION_SECRET,
  });
  // CryptoJS.AES.encrypt(phoneNumber, process.env.ENCRYPTION_SECRET).toString();

  const user = await UserModel.create({
    ...req.body,
    password: hashedPassword,
    phoneNumber: encryptPhone,
  });

  //send email
  emailEmitter.emit("sendEmail", user.email, user.userName);

  return res
    .status(201)
    .json({ success: true, message: "user created successfully", user });
};

export const login = async (req, res, next) => {
  const { email } = req.body;
  const user = await UserModel.findOne({ email });

  if (!user) {
    // return res
    //   .status(404)
    //   .json({ success: false, message: "user not found" });
    return next(new Error("user not found", { cause: 404 }));
  }

  if (user.confirmEmail === false) {
    // return res
    //   .status(401)
    //   .json({ success: false, message: "please activate your account" });
    return next(new Error("please activate your account", { cause: 400 }));
  }

  //bcrypt
  const macthPassword = compare({
    plainText: req.body.password,
    hashedPassword: user.password,
  });
  // bcrypt.compareSync(password, user.password);
  if (!macthPassword) {
    // return res
    //   .status(401)
    //   .json({ success: false, message: "invalid credentials" });
    return next(new Error("invalid credentials", { cause: 400 }));
  }

  //crypto
  /*  user.phoneNumber = CryptoJS.AES.decrypt(
      user.phoneNumber,
      process.env.ENCRYPTION_SECRET
    ).toString(CryptoJS.enc.Utf8); */

  //jwt
  const token = generateToken({
    payload: { id: user._id, isloggedin: true },
    signature:
      user.role === rolesType.user
        ? process.env.TOKEN_SECRET_USER
        : process.env.TOKEN_SECRET_ADMIN,
    options: { expiresIn: "1d" },
  });

  // jwt.sign(
  //   { id: user._id, isloggedin: true },
  //   user.role === rolesType.user
  //     ? process.env.TOKEN_SECRET_USER
  //     : process.env.TOKEN_SECRET_ADMIN
  //{ expiresIn: "1d" }

  if (user.isDeleted == true) {
    user.isDeleted = false;
    await user.save();
  }

  return res.status(200).json({
    success: true,
    message: "user logged in successfully",
    /* user */ token,
  });
};

export const activateAccount = async (req, res, next) => {
  const { token } = req.params;
  const { email } = verifyToken({
    token,
    signature: process.env.TOKEN_SECRET_EMAIL,
  });
  // jwt.verify(token, process.env.TOKEN_SECRET_EMAIL);
  const user = await UserModel.findOne({ email });
  if (!user) {
    // return res
    //   .status(404)
    //   .json({ success: false, message: "user not found" });
    return next(new Error("user not found", { cause: 404 }));
  }

  user.confirmEmail = true;
  await user.save();

  // return res
  //   .status(200)
  //   .json({ success: true, message: "account activated successfully" });
  return next(new Error("account activated successfully", { cause: 200 }));
};
