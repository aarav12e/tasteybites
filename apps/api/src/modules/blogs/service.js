import { calculateReadingTime, slugify } from "@tasteiy/shared";
import { deleteCloudinaryAsset } from "../../config/cloudinary.js";
import { BlogPost } from "../../models/BlogPost.js";
import { AppError } from "../../utils/apiResponse.js";
import { triggerNextRevalidate } from "../../utils/revalidate.js";
import { sanitizeBlogHtml } from "../../utils/sanitize.js";
import { recordAuditLog } from "../audit/service.js";

function buildBlogFilter(query, includeDrafts = false) {
  const filter = {};
  if (!includeDrafts) {
    filter.status = "published";
    filter.$or = [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }];
  } else if (query.status) {
    filter.status = query.status;
  }

  if (query.category) {
    filter.category = query.category;
  }
  if (query.tag) {
    filter.tags = query.tag;
  }
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ title: regex }, { excerpt: regex }, { tags: regex }] },
    ];
  }
  return filter;
}

export async function listBlogs(query, includeDrafts = false) {
  const page = query.page || 1;
  const limit = Math.min(query.limit || 12, 50);
  const skip = (page - 1) * limit;
  const filter = buildBlogFilter(query, includeDrafts);

  const [items, total] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    BlogPost.countDocuments(filter),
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

export async function getBlogBySlug(slug) {
  const post = await BlogPost.findOne({
    slug: slug.toLowerCase(),
    status: "published",
    $or: [{ publishedAt: null }, { publishedAt: { $lte: new Date() } }],
  }).lean();

  if (!post) {
    throw new AppError("Blog post not found", 404, "NOT_FOUND");
  }
  return post;
}

export async function getBlogById(id) {
  const post = await BlogPost.findById(id).lean();
  if (!post) {
    throw new AppError("Blog post not found", 404, "NOT_FOUND");
  }
  return post;
}

export async function createBlog(input, ip) {
  const slug = slugify(input.slug || input.title);
  const cleanContent = sanitizeBlogHtml(input.content);
  const readingTime = calculateReadingTime(cleanContent);
  const publishedAt =
    input.status === "published" ? input.publishedAt || new Date() : input.publishedAt || null;

  const post = await BlogPost.create({
    ...input,
    slug,
    content: cleanContent,
    readingTime,
    publishedAt,
  });

  await recordAuditLog({
    action: "CREATE",
    entity: "BlogPost",
    entityId: post._id,
    details: { title: post.title, status: post.status },
    ip,
  });
  await triggerNextRevalidate(["/", "/blog", `/blog/${post.slug}`]);
  return post.toObject();
}

export async function updateBlog(id, input, ip) {
  const existing = await BlogPost.findById(id);
  if (!existing) {
    throw new AppError("Blog post not found", 404, "NOT_FOUND");
  }

  if (
    existing.coverImage?.publicId &&
    input.coverImage?.publicId &&
    input.coverImage.publicId !== existing.coverImage.publicId
  ) {
    await deleteCloudinaryAsset(existing.coverImage.publicId);
  }

  if (input.gallery) {
    const nextIds = new Set(input.gallery.map((g) => g.publicId));
    for (const oldItem of existing.gallery) {
      if (oldItem.publicId && !nextIds.has(oldItem.publicId)) {
        await deleteCloudinaryAsset(oldItem.publicId);
      }
    }
  }

  const oldSlug = existing.slug;
  const nextSlug = slugify(input.slug || (input.title ? input.title : existing.slug));
  const nextContent = input.content ? sanitizeBlogHtml(input.content) : existing.content;
  const readingTime = calculateReadingTime(nextContent);
  const nextStatus = input.status || existing.status;
  let publishedAt = input.publishedAt !== undefined ? input.publishedAt : existing.publishedAt;
  if (nextStatus === "published" && !publishedAt) {
    publishedAt = new Date();
  }

  Object.assign(existing, input, {
    slug: nextSlug,
    content: nextContent,
    readingTime,
    publishedAt,
  });
  await existing.save();

  await recordAuditLog({
    action: "UPDATE",
    entity: "BlogPost",
    entityId: existing._id,
    details: { title: existing.title, status: existing.status },
    ip,
  });
  const pathsToRevalidate = ["/", "/blog", `/blog/${existing.slug}`];
  if (oldSlug && oldSlug !== existing.slug) {
    pathsToRevalidate.push(`/blog/${oldSlug}`);
  }
  await triggerNextRevalidate(pathsToRevalidate);
  return existing.toObject();
}

export async function deleteBlog(id, ip) {
  const existing = await BlogPost.findById(id);
  if (!existing) {
    throw new AppError("Blog post not found", 404, "NOT_FOUND");
  }

  if (existing.coverImage?.publicId) {
    await deleteCloudinaryAsset(existing.coverImage.publicId);
  }
  for (const g of existing.gallery) {
    if (g.publicId) {
      await deleteCloudinaryAsset(g.publicId);
    }
  }

  const slug = existing.slug;
  await existing.deleteOne();
  await recordAuditLog({
    action: "DELETE",
    entity: "BlogPost",
    entityId: id,
    details: { title: existing.title },
    ip,
  });
  await triggerNextRevalidate(["/", "/blog", `/blog/${slug}`]);
  return { deleted: true };
}
