import e from "express";
import mongoose, { model, Schema, Types } from "mongoose";

const messageSchema = new Schema(
  {
    //body
    content: {
      type: String,
      required: true,
    },
    //sender
    //reference document id
    sender: {
      type: Types.ObjectId,
      ref: "User",
    },
    //receiver
    receiver: {
      type: Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

export const MessageModel = mongoose.model("Message", messageSchema);
