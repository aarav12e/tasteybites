import mongoose from "mongoose";

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, required: true },
  },
  { _id: false }
);

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    email: { type: String, default: "", lowercase: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, required: true, trim: true },
    type: { type: String, enum: ["review", "suggestion"], default: "review" },
    photo: { type: photoSchema, default: null },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    isFeatured: { type: Boolean, default: false },
    verifiedBuyer: { type: Boolean, default: false },
  },
  { timestamps: true }
);

testimonialSchema.index({ status: 1, isFeatured: -1, createdAt: -1 });

export const Testimonial = mongoose.model("Testimonial", testimonialSchema);
