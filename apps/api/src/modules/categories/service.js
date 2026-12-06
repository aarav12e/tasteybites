import { slugify } from "@tasteiy/shared";
import { deleteCloudinaryAsset } from "../../config/cloudinary.js";
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";
import { AppError } from "../../utils/apiResponse.js";
import { triggerNextRevalidate } from "../../utils/revalidate.js";
import { recordAuditLog } from "../audit/service.js";

export async function listPublicCategories() {
  return Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();
}

export async function listAdminCategories() {
  return Category.find().sort({ order: 1, name: 1 }).lean();
}

export async function createCategory(input, ip) {
  const slug = input.slug || slugify(input.name);
  const category = await Category.create({ ...input, slug });
  await recordAuditLog({
    action: "CREATE",
    entity: "Category",
    entityId: category._id,
    details: { name: category.name },
    ip,
  });
  await triggerNextRevalidate(["/", "/shop"]);
  return category.toObject();
}

export async function updateCategory(id, input, ip) {
  const existing = await Category.findById(id);
  if (!existing) {
    throw new AppError("Category not found", 404, "NOT_FOUND");
  }

  const nextSlug = input.slug || (input.name ? slugify(input.name) : existing.slug);
  if (
    existing.image?.publicId &&
    input.image !== undefined &&
    input.image?.publicId !== existing.image.publicId
  ) {
    await deleteCloudinaryAsset(existing.image.publicId);
  }

  Object.assign(existing, input, { slug: nextSlug });
  await existing.save();

  await recordAuditLog({
    action: "UPDATE",
    entity: "Category",
    entityId: existing._id,
    details: { name: existing.name },
    ip,
  });
  await triggerNextRevalidate(["/", "/shop"]);
  return existing.toObject();
}

export async function deleteCategory(id, ip) {
  const existing = await Category.findById(id);
  if (!existing) {
    throw new AppError("Category not found", 404, "NOT_FOUND");
  }
  const linkedProducts = await Product.countDocuments({ category: existing._id });
  if (linkedProducts > 0) {
    throw new AppError(
      `Cannot delete category with ${linkedProducts} linked product(s)`,
      400,
      "CATEGORY_IN_USE"
    );
  }
  if (existing.image?.publicId) {
    await deleteCloudinaryAsset(existing.image.publicId);
  }
  await existing.deleteOne();
  await recordAuditLog({
    action: "DELETE",
    entity: "Category",
    entityId: id,
    details: { name: existing.name },
    ip,
  });
  await triggerNextRevalidate(["/", "/shop"]);
  return { deleted: true };
}
