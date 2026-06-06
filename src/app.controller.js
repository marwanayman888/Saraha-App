import connectDB from "./DB/connection.js";
import authRouter from "./Modules/Auth/auth.controller.js";
import messageRouter from "./Modules/Messages/message.controller.js";
import userRouter from "./Modules/User/user.controller.js";
import globalErrorHandler from "./utils/errorHandling/globalErrorHandler.js";
import notFoundHandler from "./utils/errorHandling/notFoundHandler.js";
import cors from "cors";

export const bootstrap = async (app, express) => {
  await connectDB();

  app.use(cors());

  app.use(express.json());

  app.use("/auth", authRouter);
  app.use("/messages", messageRouter);
  app.use("/users", userRouter);

  app.all("*", notFoundHandler);
  app.use(globalErrorHandler);
};
