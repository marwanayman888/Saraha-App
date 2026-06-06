import jwt from "jsonwebtoken";
import { UserModel } from "../DB/models/user.model.js";
import { verifyToken } from "../utils/tokens/token.js";

export const rolesType = {
  admin: "admin",
  user: "user",
};

//authentication middleware
export const authMiddleware = async (req, res, next) => {
  try {
    const { authorization } = req.headers;
    if (!authorization) {
      // return res
      //   .status(401)
      //   .json({ success: false, message: "Authorization token is required" });
      return next(new Error("Authorization token is required", { cause: 401 }));
    }
    const [Bearer, token] = authorization.split(" ");
    let TOKEN_SIGNATURE = undefined;
    switch (Bearer) {
      case "User":
        TOKEN_SIGNATURE = process.env.TOKEN_SECRET_USER;
        break;
      case "Admin":
        TOKEN_SIGNATURE = process.env.TOKEN_SECRET_ADMIN;
        break;
      default:
        break;
    }

    const decoded = verifyToken({ token, signature: TOKEN_SIGNATURE });
    // jwt.verify(token, TOKEN_SIGNATURE);
    if (!decoded) {
      // return res
      //   .status(401)
      //   .json({ success: false, message: "Invalid payload" });
      return next(new Error("Invalid payload", { cause: 401 }));
    }
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      // return res
      //   .status(401)
      //   .json({ success: false, message: "User not found" });
      return next(new Error("User not found", { cause: 401 }));
    }

    if (user.changedAt?.getTime() >= decoded.iat * 1000)
      return next(
        new Error("Token is expired please login again", { cause: 401 })
      );

    if (user.isDeleted == true)
      return next(new Error("Please login again", { cause: 401 }));

    req.user = user;
    next();
  } catch (error) {
    // return res
    //   .status(500)
    //   .json({ success: false, error: error.message, stack: error.stack });
    return next(error);
  }
};

//authorization middleware

export const allowTo = (roles = []) => {
  return (req, res, next) => {
    try {
      if (!roles.includes(req.user.role)) {
        // return res
        //   .status(403)
        //   .json({ success: false, message: "forbidden account" });
        return next(new Error("forbidden account", { cause: 403 }));
      }
      next();
    } catch (error) {
      // return res
      //   .status(500)
      //   .json({ success: false, error: error.message, stack: error.stack });
      return next(error);
    }
  };
};
