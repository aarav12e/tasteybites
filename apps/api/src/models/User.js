import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: "Home", maxlength: 40 },
    line1: { type: String, required: true, trim: true, maxlength: 200 },
    line2: { type: String, trim: true, default: "", maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, required: true, trim: true, maxlength: 10 },
    country: { type: String, trim: true, default: "India", maxlength: 60 },
    gpsLocation: { type: String, trim: true, default: "", maxlength: 500 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    auth0Id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    avatar: { type: String, default: "" },
    phone: { type: String, trim: true, default: "" },
    addresses: { type: [addressSchema], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
