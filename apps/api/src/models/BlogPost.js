import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, required: true },
  },
  { _id: false }
);

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, required: true },
    caption: { type: String, default: "" },
  },
  { _id: false }
);

const affiliateLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
    merchant: { type: String, required: true },
    imageUrl: { type: String, default: "" },
  },
  { _id: false }
);

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: imageSchema, required: true },
    gallery: { type: [galleryItemSchema], default: [] },
    affiliateLinks: { type: [affiliateLinkSchema], default: [] },
    tags: [{ type: String, trim: true }],
    category: { type: String, default: "Heritage & Recipes", trim: true },
    readingTime: { type: Number, default: 3 },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date, default: null },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      ogImage: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

blogPostSchema.index({ status: 1, publishedAt: -1 });
blogPostSchema.index({ tags: 1, category: 1 });
blogPostSchema.index({ title: "text", excerpt: "text", tags: "text" });

export const BlogPost = mongoose.model("BlogPost", blogPostSchema);
