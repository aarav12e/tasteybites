import type { ImageAsset } from "../schemas/common.js";
import type { AffiliateLink, BlogGalleryItem } from "../schemas/blog.js";
import type { OrderStatus } from "../schemas/order.js";
import type { WeightOption } from "../schemas/product.js";

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  errors?: Record<string, string[]>;
}

export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: ImageAsset | null;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: CategoryDTO | string;
  tags: string[];
  price: number;
  compareAtPrice?: number | null;
  currency: "INR";
  weightOptions: WeightOption[];
  images: ImageAsset[];
  stock: number;
  isFeatured: boolean;
  isPublished: boolean;
  ingredients: string;
  shelfLife: string;
  spiceLevel: "mild" | "medium" | "spicy" | "sweet" | "none";
  isVeg: boolean;
  seo?: {
    title?: string;
    description?: string;
  };
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostDTO {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: ImageAsset;
  gallery: BlogGalleryItem[];
  affiliateLinks: AffiliateLink[];
  tags: string[];
  category: string;
  readingTime: number;
  status: "draft" | "published";
  publishedAt?: string | null;
  seo?: {
    title?: string;
    description?: string;
    ogImage?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemDTO {
  product: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  weightLabel?: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    gpsLocation?: string;
  };
  items: OrderItemDTO[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  coupon?: string | null;
  payment: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    status: "pending" | "paid" | "failed" | "refunded";
    method?: string;
  };
  status: OrderStatus;
  tracking?: {
    carrier?: string;
    trackingId?: string;
    url?: string;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialDTO {
  _id: string;
  name: string;
  city: string;
  rating: number;
  message: string;
  type: "review" | "suggestion";
  photo?: ImageAsset | null;
  status: "pending" | "approved" | "rejected";
  isFeatured?: boolean;
  verifiedBuyer?: boolean;
  createdAt: string;
}

export interface CouponDTO {
  _id: string;
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  maxDiscount?: number | null;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface StoreSettingsDTO {
  shippingFee: number;
  freeShippingAbove: number;
  announcement: {
    enabled: boolean;
    text: string;
    link?: string;
  };
  socials: {
    instagram?: string;
    whatsapp?: string;
    facebook?: string;
    youtube?: string;
  };
  fssai: string;
  supportEmail: string;
  supportPhone: string;
  blockedPincodes?: string[];
  serviceableStates?: string[];
}

export interface UserAddressDTO {
  _id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  gpsLocation?: string;
  isDefault: boolean;
}

export interface UserProfileDTO {
  _id: string;
  auth0Id: string;
  email: string;
  name: string;
  avatar?: string;
  phone: string;
  addresses: UserAddressDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionUser {
  auth0Id: string;
  email: string;
  name: string;
  avatar?: string;
}
