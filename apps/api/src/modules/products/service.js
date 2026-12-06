import { mongoIdRegex, slugify } from "@tasteiy/shared";
import { deleteCloudinaryAsset } from "../../config/cloudinary.js";
import { Category } from "../../models/Category.js";
import { Product } from "../../models/Product.js";
import { AppError } from "../../utils/apiResponse.js";
import { triggerNextRevalidate } from "../../utils/revalidate.js";
import { recordAuditLog } from "../audit/service.js";

async function buildProductFilter(query, includeUnpublished = false) {
  const filter = includeUnpublished ? {} : { isPublished: true };

  if (query.category) {
    if (mongoIdRegex.test(query.category)) {
      filter.category = query.category;
    } else {
      const cat = await Category.findOne({ slug: query.category.toLowerCase() }).select("_id").lean();
      if (cat) {
        filter.category = cat._id;
      } else {
        filter.category = null;
      }
    }
  }

  if (query.tag) {
    filter.tags = query.tag;
  }

  if (query.featured) {
    filter.isFeatured = true;
  }

  if (query.inStock) {
    filter.stock = { $gt: 0 };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
    if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
  }

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { shortDescription: regex }, { tags: regex }];
  }

  return filter;
}

function getSortSpec(sort) {
  switch (sort) {
    case "price_asc":
      return { price: 1 };
    case "price_desc":
      return { price: -1 };
    case "rating":
      return { ratingAvg: -1, ratingCount: -1 };
    case "popular":
      return { isFeatured: -1, ratingCount: -1, createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
}

export async function listProducts(query, includeUnpublished = false) {
  const page = query.page || 1;
  const limit = Math.min(query.limit || 12, 50);
  const skip = (page - 1) * limit;

  const filter = await buildProductFilter(query, includeUnpublished);
  const sortSpec = getSortSpec(query.sort);

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sortSpec)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductBySlug(slug) {
  const product = await Product.findOne({ slug: slug.toLowerCase(), isPublished: true })
    .populate("category", "name slug")
    .lean();
  if (!product) {
    throw new AppError("Product not found", 404, "NOT_FOUND");
  }
  return product;
}

export async function getProductById(id) {
  const product = await Product.findById(id).populate("category", "name slug").lean();
  if (!product) {
    throw new AppError("Product not found", 404, "NOT_FOUND");
  }
  return product;
}

export async function createProduct(input, ip) {
  const categoryExists = await Category.exists({ _id: input.category });
  if (!categoryExists) {
    throw new AppError("Selected category does not exist", 400, "INVALID_CATEGORY");
  }
  const slug = input.slug || slugify(input.name);
  const product = await Product.create({ ...input, slug });
  await recordAuditLog({
    action: "CREATE",
    entity: "Product",
    entityId: product._id,
    details: { name: product.name, price: product.price },
    ip,
  });
  await triggerNextRevalidate(["/", "/shop", `/shop/${product.slug}`]);
  return product.toObject();
}

export async function updateProduct(id, input, ip) {
  const existing = await Product.findById(id);
  if (!existing) {
    throw new AppError("Product not found", 404, "NOT_FOUND");
  }

  if (input.category) {
    const categoryExists = await Category.exists({ _id: input.category });
    if (!categoryExists) {
      throw new AppError("Selected category does not exist", 400, "INVALID_CATEGORY");
    }
  }

  if (input.images) {
    const nextPublicIds = new Set(input.images.map((img) => img.publicId));
    for (const oldImg of existing.images) {
      if (oldImg.publicId && !nextPublicIds.has(oldImg.publicId)) {
        await deleteCloudinaryAsset(oldImg.publicId);
      }
    }
  }

  const nextSlug = input.slug || (input.name ? slugify(input.name) : existing.slug);
  Object.assign(existing, input, { slug: nextSlug });
  await existing.save();

  await recordAuditLog({
    action: "UPDATE",
    entity: "Product",
    entityId: existing._id,
    details: { name: existing.name, price: existing.price, isPublished: existing.isPublished },
    ip,
  });
  await triggerNextRevalidate(["/", "/shop", `/shop/${existing.slug}`]);
  return existing.toObject();
}

export async function deleteProduct(id, ip) {
  const existing = await Product.findById(id);
  if (!existing) {
    throw new AppError("Product not found", 404, "NOT_FOUND");
  }

  for (const img of existing.images) {
    if (img.publicId) {
      await deleteCloudinaryAsset(img.publicId);
    }
  }

  const slug = existing.slug;
  await existing.deleteOne();
  await recordAuditLog({
    action: "DELETE",
    entity: "Product",
    entityId: id,
    details: { name: existing.name },
    ip,
  });
  await triggerNextRevalidate(["/", "/shop", `/shop/${slug}`]);
  return { deleted: true };
}
