import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, required: true },
  },
  { _id: false }
);

const weightOptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    stock: { type: Number, required: true, min: 0 },
    sku: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    tags: [{ type: String, trim: true }],
    price: { type: Number, required: true, min: 1 },
    compareAtPrice: { type: Number, default: null },
    currency: { type: String, default: "INR" },
    weightOptions: { type: [weightOptionSchema], default: [] },
    images: { type: [imageSchema], required: true },
    stock: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    ingredients: { type: String, default: "" },
    shelfLife: { type: String, default: "30 days in airtight container" },
    spiceLevel: {
      type: String,
      enum: ["mild", "medium", "spicy", "sweet", "none"],
      default: "mild",
    },
    isVeg: { type: Boolean, default: true },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
    ratingAvg: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, isPublished: 1 });
productSchema.index({ isPublished: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ name: "text", tags: "text", shortDescription: "text" });

export const Product = mongoose.model("Product", productSchema);
