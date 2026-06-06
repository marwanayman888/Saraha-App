import { UserModel } from "../../DB/models/user.model.js";
import { MessageModel } from "../../DB/models/message.model.js";
import { flags } from "./message.validation.js";

export const sendMessage = async (req, res, next) => {
  try {
    const { content, receiver } = req.body;
    const user = await UserModel.findById(receiver);
    if (!user) return next(new Error("Receiver not found", { cause: 404 }));

    const message = await MessageModel.create({
      content,
      sender: req.user._id,
      receiver,
    });
    if (!message) return next(new Error("message not sent", { cause: 500 }));

    return res.status(200).json({
      success: true,
      message: "message sent successfully",
      results: message,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error.message, stack: error.stack });
  }
};

export const getSingleMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const message = await MessageModel.findById(messageId).populate([
      {
        path: "sender",
        select: "userName email -_id",
      },
      {
        path: "receiver",
        select: "userName email -_id",
      },
    ]);
    if (!message) return next(new Error("message not found", { cause: 404 }));

    //ObjectID always return false so we should convert it into string
    // if (
    //   message.receiver.toString() == req.user._id.toString() ||
    //   message.sender.toString() == req.user._id.toString()
    // ) {
    //   return res.status(200).json({ success: true, results: message });
    // }
    // return next(new Error("unauthorized access", { cause: 403 }));

    //id not working with populate so we have to check by email

    if (
      message.receiver?.email == user.email ||
      message.sender?.email == user.email
    ) {
      return res.status(200).json({ success: true, results: message });
    }
    return next(new Error("unauthorized access", { cause: 403 }));
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error.message, stack: error.stack });
  }
};

export const getAllMessages = async (req, res, next) => {
  try {
    const { flag } = req.query;
    return res.status(200).json({
      success: true,
      results:
        flag == flags.inbox
          ? await MessageModel.find({ receiver: req.user._id })
          : await MessageModel.find({ sender: req.user._id }),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error.message, stack: error.stack });
  }
};

export const updateMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const message = await MessageModel.findByIdAndUpdate(messageId, req.body);
    if (!message) return next(new Error("message not found", { cause: 404 }));
    if (
      message.receiver.toString() == req.user._id.toString() ||
      message.sender.toString() == req.user._id.toString()
    ) {
      const updatedMessage = await MessageModel.findByIdAndUpdate(
        messageId,
        req.body,
        { new: true }
      );
      return res.status(200).json({ success: true, results: updatedMessage });
    }
    return next(new Error("Unauthorized access", { cause: 403 }));
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error.message, stack: error.stack });
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    const message = await MessageModel.findByIdAndDelete(messageId);
    if (!message) return next(new Error("message not found", { cause: 404 }));
    if (
      message.receiver.toString() == req.user._id.toString() ||
      message.sender.toString() == req.user._id.toString()
    ) {
      return res.status(200).json({ success: true, results: message });
    }
    return next(new Error("unauthorized access", { cause: 403 }));
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, error: error.message, stack: error.stack });
  }
};
