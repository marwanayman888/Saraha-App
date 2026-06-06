import { Router } from "express";
import * as messageService from "./message.service.js";
import * as messageValidation from "./message.validation.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import { allowTo, authMiddleware } from "../../middleware/auth.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";

const router = Router();

//create || send message

router.post(
  "/",
  authMiddleware,
  allowTo(["user"]),
  validation(messageValidation.sendMessageSchema),
  asyncHandler(messageService.sendMessage)
);

// get single messages

router.get(
  "/:messageId",
  authMiddleware,
  validation(messageValidation.getSingleMessageSchema),
  allowTo(["user"]),
  asyncHandler(messageService.getSingleMessage)
);

//get all messages

router.get(
  "/",
  authMiddleware,
  validation(messageValidation.getAllMessageSchema),
  allowTo(["user"]),
  asyncHandler(messageService.getAllMessages)
);

//update message

router.patch(
  "/:messageId",
  authMiddleware,
  validation(messageValidation.updateMessageSchema),
  allowTo(["user"]),
  asyncHandler(messageService.updateMessage)
);

//delete message

router.delete(
  "/:messageId",
  authMiddleware,
  validation(messageValidation.deleteMessageSchema),
  allowTo(["user"]),
  asyncHandler(messageService.deleteMessage)
);

export default router;
