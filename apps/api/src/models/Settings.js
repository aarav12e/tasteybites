import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "store", unique: true },
    shippingFee: { type: Number, default: 60 },
    freeShippingAbove: { type: Number, default: 799 },
    announcement: {
      enabled: { type: Boolean, default: true },
      text: {
        type: String,
        default: "Free Pan-India Delivery on orders above ₹799 • Use code HERITAGE10 for 10% off!",
      },
      link: { type: String, default: "/shop" },
    },
    socials: {
      instagram: { type: String, default: "https://instagram.com/tasteiy" },
      whatsapp: { type: String, default: "919876543210" },
      facebook: { type: String, default: "https://facebook.com/tasteiy" },
      youtube: { type: String, default: "" },
    },
    fssai: { type: String, default: "10024042001234" },
    supportEmail: { type: String, default: "namaste@tasteiy.com" },
    supportPhone: { type: String, default: "+91 98765 43210" },
    blockedPincodes: { type: [String], default: [] },
    serviceableStates: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Settings = mongoose.model("Settings", settingsSchema);
