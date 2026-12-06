import mongoose from "mongoose";

const contactMsgSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    subject: { type: String, default: "General Enquiry" },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

contactMsgSchema.index({ isRead: 1, createdAt: -1 });

export const ContactMsg = mongoose.model("ContactMsg", contactMsgSchema);
