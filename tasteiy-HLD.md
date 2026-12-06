# Tasteiy.com — High Level Design (HLD)

**Audience:** Coding agent (Antigravity) and developers
**Author role:** Senior Full-Stack Developer
**Version:** 1.0

---

## 1. Product Summary

**Tasteiy** is a standalone e-commerce platform for traditional snacks and food. Customers browse and buy products and read food blogs. A single hidden admin (the owner) manages products, prices, orders, blogs and testimonials.

### Core capabilities
| Area | Description |
|---|---|
| Storefront | SEO-friendly landing page, product listing, product detail, cart, checkout |
| Payments | Razorpay (orders, signature verification, webhooks) |
| Admin panel | Hidden URL + unique ID + password. Full CRUD for products, prices, blogs, orders, testimonials |
| Blog | Admin-only authoring (text, photos, visuals, affiliate links). Customers read only |
| Testimonials / Suggestions | Visitors submit reviews and ideas. Admin approves before display |
| Media | Cloudinary for all images |

---

## 2. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | **Next.js (App Router)** + Tailwind CSS + **daisyUI** | SSR/SSG/ISR for SEO, fast UI theming |
| Backend | **Node.js + Express** | Simple REST API, easy on Render |
| Database | **MongoDB Atlas** + Mongoose | Flexible product/blog schema |
| Images | **Cloudinary** | CDN, auto-optimisation, transformations |
| Payments | **Razorpay** | INR payments, UPI, cards, wallets |
| Notifications UI | **react-hot-toast** | Lightweight toasts |
| Validation | **Zod** (shared on both sides) | One schema, front and back |
| Hosting | Frontend: **Hostinger** · Backend: **Render.com** | As decided |

> ### ⚠️ Hosting note (important)
> Next.js SSR/ISR needs a **Node.js runtime**. Hostinger **shared hosting cannot run Next.js SSR**. Use Hostinger's **Node.js Web App hosting / Business / Cloud plan** or a **VPS**. If only static hosting is available, use `output: 'export'` (SSG only) — but then admin and dynamic pages must be fully client-side, and you lose ISR. Decide this before development starts.
>
> Render free tier **sleeps after inactivity** (cold start of 30–60 s). Use a paid instance for production, or ping `/api/health` every 10 minutes with a free uptime monitor.

---

## 3. System Architecture

```mermaid
flowchart LR
    U[Customer Browser] -->|HTTPS| FE[Next.js on Hostinger]
    A[Admin Browser] -->|Hidden URL| FE
    FE -->|REST / JSON, cookies| BE[Node + Express on Render]
    BE --> DB[(MongoDB Atlas)]
    BE -->|Signed upload| CL[Cloudinary]
    U -->|Direct image load via CDN| CL
    FE -->|Checkout script| RP[Razorpay]
    BE -->|Create order / verify| RP
    RP -->|Webhook| BE
```

### Request flow summary
1. Public pages are rendered by Next.js (SSG/ISR) and fetch data from the Express API.
2. Admin actions go through the hidden route and hit protected API endpoints using a JWT in an **httpOnly cookie**.
3. Images upload to Cloudinary (signed by backend); only the returned URL and `public_id` are stored in MongoDB.
4. Payments: backend creates the Razorpay order, the frontend opens Razorpay Checkout, the backend verifies the signature, and a webhook is the source of truth.

---

## 4. Repository Structure (Monorepo)

```
tasteiy/
├── apps/
│   ├── web/                      # Next.js frontend (deploy to Hostinger)
│   │   ├── app/
│   │   │   ├── (public)/
│   │   │   │   ├── page.tsx                 # Landing page
│   │   │   │   ├── shop/page.tsx
│   │   │   │   ├── shop/[slug]/page.tsx
│   │   │   │   ├── blog/page.tsx
│   │   │   │   ├── blog/[slug]/page.tsx
│   │   │   │   ├── cart/page.tsx
│   │   │   │   ├── checkout/page.tsx
│   │   │   │   ├── order/[id]/page.tsx
│   │   │   │   ├── testimonials/page.tsx
│   │   │   │   ├── about/ contact/ policies/
│   │   │   ├── [adminPath]/             # Hidden admin (value from env)
│   │   │   │   ├── login/page.tsx
│   │   │   │   ├── dashboard/page.tsx
│   │   │   │   ├── products/ ...
│   │   │   │   ├── blogs/ ...
│   │   │   │   ├── orders/ ...
│   │   │   │   ├── testimonials/ ...
│   │   │   ├── sitemap.ts
│   │   │   ├── robots.ts
│   │   │   └── layout.tsx
│   │   ├── components/ (ui, product, blog, admin, skeletons)
│   │   ├── lib/ (api client, env, razorpay loader, utils)
│   │   ├── middleware.ts
│   │   ├── tailwind.config.ts
│   │   └── .env.example
│   └── api/                      # Node.js backend (deploy to Render)
│       ├── src/
│       │   ├── config/ (env.js, db.js, cloudinary.js, razorpay.js)
│       │   ├── models/
│       │   ├── modules/ (auth, products, categories, blogs, orders,
│       │   │             payments, testimonials, uploads, newsletter)
│       │   ├── middleware/ (auth, rateLimit, validate, error, upload)
│       │   ├── utils/
│       │   ├── app.js
│       │   └── server.js
│       └── .env.example
├── packages/
│   └── shared/                   # Zod schemas and shared types
└── README.md
```

---

## 5. Environment Configuration (everything via `.env`)

**Rule for the agent:** No URL, key, path, or secret may be hardcoded. All values are read through one validated config file (`config/env.js` / `lib/env.ts`) that **fails fast on startup** if a variable is missing (validate with Zod).

### 5.1 Backend — `apps/api/.env.example`
```env
NODE_ENV=production
PORT=5000

# URLs
CLIENT_URL=https://tasteiy.com
ALLOWED_ORIGINS=https://tasteiy.com,https://www.tasteiy.com

# Database
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/tasteiy

# Auth
JWT_SECRET=<long-random-string>
JWT_EXPIRES_IN=1d
COOKIE_DOMAIN=.tasteiy.com
ADMIN_ID=<your-unique-admin-id>
ADMIN_PASSWORD_HASH=<bcrypt-hash>        # never plain text
ADMIN_SETUP_KEY=<one-time-bootstrap-key>

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=tasteiy

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
AUTH_RATE_LIMIT_MAX=5
FORM_RATE_LIMIT_MAX=10

# Email (optional)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
MAIL_FROM=orders@tasteiy.com
```

### 5.2 Frontend — `apps/web/.env.example`
```env
NEXT_PUBLIC_SITE_URL=https://tasteiy.com
NEXT_PUBLIC_SITE_NAME=Tasteiy
NEXT_PUBLIC_API_URL=https://api-tasteiy.onrender.com/api/v1
NEXT_PUBLIC_RAZORPAY_KEY_ID=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_GA_ID=

# Hidden admin route segment (server-only: NOT prefixed with NEXT_PUBLIC)
ADMIN_PATH=tz-k8x29-control-room
REVALIDATE_SECRET=<random>
```

> The `ADMIN_PATH` is read server-side in `middleware.ts`. Do not expose it to client bundles and do not link to it from anywhere public.

---

## 6. Design System

### 6.1 Colour Palette — "Warm Heritage Kitchen"
Inspired by turmeric, chilli, jaggery, curry leaf and clay. Warm tones stimulate appetite and signal tradition.

| Role | Name | Hex | Use |
|---|---|---|---|
| Primary | Saffron Gold | `#E9A21B` | Main CTAs, highlights |
| Secondary | Chilli Red | `#C2391D` | Sale tags, accents, hover |
| Accent | Curry Leaf Green | `#4F7F3A` | Success, "pure/veg" badges |
| Neutral dark | Roasted Brown | `#3B2416` | Text, footer, headings |
| Base 100 | Cream | `#FFF8EC` | Page background |
| Base 200 | Almond | `#F6E8D0` | Cards, sections |
| Base 300 | Jaggery | `#E6CFA8` | Borders, dividers |
| Info | Sky Chai | `#3A86A8` | Info alerts |
| Warning | Honey | `#F2B134` | Warnings |
| Error | Deep Chilli | `#B3261E` | Errors |

**Contrast:** Use Roasted Brown text on Cream/Saffron. Use white text on Chilli Red and Curry Leaf Green. Do not put white text on Saffron.

### 6.2 daisyUI Custom Theme (`tailwind.config.ts`)
```ts
import daisyui from "daisyui";
import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-playfair)", "serif"],
        body: ["var(--font-poppins)", "sans-serif"],
        accent: ["var(--font-caveat)", "cursive"],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        tasteiy: {
          primary: "#E9A21B",
          "primary-content": "#3B2416",
          secondary: "#C2391D",
          "secondary-content": "#FFFFFF",
          accent: "#4F7F3A",
          "accent-content": "#FFFFFF",
          neutral: "#3B2416",
          "neutral-content": "#FFF8EC",
          "base-100": "#FFF8EC",
          "base-200": "#F6E8D0",
          "base-300": "#E6CFA8",
          "base-content": "#3B2416",
          info: "#3A86A8",
          success: "#4F7F3A",
          warning: "#F2B134",
          error: "#B3261E",
          "--rounded-box": "1rem",
          "--rounded-btn": "0.75rem",
        },
      },
    ],
  },
} satisfies Config;
```

### 6.3 Typography
| Use | Font | Weights | Notes |
|---|---|---|---|
| Headings (H1–H3), logo | **Playfair Display** | 600, 700 | Elegant and traditional, premium feel |
| Body, UI, buttons, prices | **Poppins** | 400, 500, 600 | Clean, very readable on mobile |
| Accent (taglines, "Handmade", ribbons) | **Caveat** | 500 | Use sparingly, handwritten feel |
| Blog long-form text (optional) | **Lora** | 400, 500 | Comfortable reading |

Load with `next/font/google` (self-hosted, no layout shift):
```ts
import { Playfair_Display, Poppins, Caveat } from "next/font/google";
export const playfair = Playfair_Display({ subsets:["latin"], variable:"--font-playfair", display:"swap" });
export const poppins  = Poppins({ subsets:["latin"], weight:["400","500","600"], variable:"--font-poppins", display:"swap" });
export const caveat   = Caveat({ subsets:["latin"], variable:"--font-caveat", display:"swap" });
```

**Scale:** H1 `clamp(2.25rem, 5vw, 4rem)` · H2 `2rem` · H3 `1.5rem` · Body `1rem / 1.6` · Small `0.875rem`.

---

## 7. Frontend Design

### 7.1 Rendering strategy (for SEO)
| Page | Strategy |
|---|---|
| Landing, About, Policies | SSG |
| Shop list, Product detail | **ISR** (`revalidate: 300`) + on-demand revalidation when admin edits |
| Blog list, Blog post | **ISR** + on-demand revalidation |
| Cart, Checkout, Order status | Client-side (`noindex`) |
| Admin | Client-side, `noindex, nofollow`, excluded from sitemap |

### 7.2 SEO checklist
- `generateMetadata()` per page (title, description, canonical, Open Graph, Twitter card).
- **JSON-LD** structured data: `Product`, `Offer`, `Organization`, `Article`, `BreadcrumbList`, `Review`.
- `sitemap.ts` (products + blogs, dynamic) and `robots.ts` (disallow admin, cart, checkout).
- Clean slugs: `/shop/murukku-250g`, `/blog/history-of-chakli`.
- Use `next/image` with Cloudinary loader, `alt` text mandatory (admin form must require it).
- Core Web Vitals targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms.

### 7.3 Landing page sections (top to bottom)
1. **Announcement bar:** free delivery over ₹X / festival offer.
2. **Sticky navbar:** logo, Shop, Blog, Reviews, About, search, cart icon with badge.
3. **Hero:** headline, sub-line in Caveat, primary CTA "Shop Now", secondary "Read Our Story", a rotating product image.
4. **Trust strip:** 100% Traditional · No Preservatives · Handmade · Secure Payments · Pan-India Delivery.
5. **Shop by category:** image cards.
6. **Best sellers / New arrivals:** product carousel.
7. **Our story / Why Tasteiy:** split section with image.
8. **How it's made:** 3–4 step visual.
9. **Offers banner:** coupon or combo pack.
10. **Testimonials:** approved reviews carousel + "Share your thoughts" CTA.
11. **From the blog:** latest 3 posts.
12. **Newsletter signup** + Instagram / WhatsApp link.
13. **FAQ** (also marked up with FAQ schema).
14. **Footer:** links, policies, contact, FSSAI number, payment icons.

### 7.4 Performance and UX requirements
| Requirement | Implementation |
|---|---|
| **Lazy loading** | `next/image` (lazy by default; `priority` only for hero), `next/dynamic` for below-the-fold sections, carousels, Razorpay script and the rich-text editor; `loading="lazy"` for iframes/videos |
| **Skeleton loading** | `loading.tsx` for each route, plus `<ProductCardSkeleton />`, `<BlogCardSkeleton />`, `<TableSkeleton />` using daisyUI `skeleton` class |
| **react-hot-toast** | Single `<Toaster />` in root layout; wrapper `notify.success / error / promise` for add-to-cart, payment results, admin CRUD, form submit |
| **Error and empty states** | `error.tsx`, `not-found.tsx`, friendly empty cart/shop states |
| **Forms** | `react-hook-form` + Zod resolver, disable submit while pending |
| **Accessibility** | Semantic HTML, focus rings, ARIA labels, WCAG AA contrast |
| **Mobile first** | Majority of traffic will be mobile; sticky "Add to cart" bar on product page |
| **State** | Cart in Zustand with localStorage persistence (client only); server data via SWR or TanStack Query in client components |

### 7.5 Hidden admin route guard (`middleware.ts`)
- Admin path is read from `process.env.ADMIN_PATH`.
- Any request to `/admin`, `/dashboard`, `/wp-admin` etc. returns a **404** (not a redirect).
- `/${ADMIN_PATH}/*` is allowed; if no valid admin cookie exists, only `/${ADMIN_PATH}/login` renders.
- Admin pages send `X-Robots-Tag: noindex, nofollow`.

---

## 8. Backend Design

### 8.1 Layered architecture
```
Route → Validate (Zod) → Controller → Service → Model (Mongoose)
                   ↑ rate limit / auth / error middleware ↑
```
One folder per module (`modules/products/{routes,controller,service,schema}.js`). Controllers must stay thin; business logic goes in services.

### 8.2 Global middleware
`helmet` · `cors` (origin whitelist from env, `credentials: true`) · `compression` · `express-json` (limit 1 MB) · `cookie-parser` · `express-mongo-sanitize` · `hpp` · `morgan` (dev) / `pino` (prod) · centralised error handler · request ID.

### 8.3 Rate limiting (`express-rate-limit`)
| Scope | Limit (env-driven) |
|---|---|
| Global API | 300 req / 15 min / IP |
| `POST /admin/login` | **5 attempts / 15 min / IP**, plus temporary account lock after repeated failures |
| Testimonial / contact / newsletter | 10 / hour / IP |
| Payment create-order | 20 / hour / IP |
| Webhook route | Excluded from IP limits (verified by signature instead) |

Set `app.set("trust proxy", 1)` because Render sits behind a proxy.

### 8.4 API Endpoints (base: `/api/v1`)

**Public**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Uptime check |
| GET | `/products` | List with filters: category, price, search, sort, pagination |
| GET | `/products/:slug` | Product detail |
| GET | `/categories` | Category list |
| GET | `/blogs` · `/blogs/:slug` | Published blog posts |
| GET | `/testimonials` | Approved testimonials |
| POST | `/testimonials` | Submit review/suggestion (goes to pending) |
| POST | `/orders` | Create order and Razorpay order |
| POST | `/payments/verify` | Verify Razorpay signature |
| POST | `/payments/webhook` | Razorpay webhook (raw body) |
| GET | `/orders/track/:orderNumber` | Order status (with phone/email check) |
| POST | `/newsletter` · `/contact` | Lead capture |
| POST | `/coupons/validate` | Check coupon |

**Admin (JWT cookie required)**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/admin/login` · `/admin/logout` | Auth |
| GET | `/admin/me` | Session check |
| GET | `/admin/stats` | Dashboard numbers |
| POST/PUT/DELETE | `/admin/products/:id?` | Full CRUD, price, stock, publish toggle |
| POST/PUT/DELETE | `/admin/categories/:id?` | Category CRUD |
| POST/PUT/DELETE | `/admin/blogs/:id?` | Blog CRUD |
| GET/PATCH | `/admin/orders/:id?` | View orders, update status, tracking ID |
| GET/PATCH/DELETE | `/admin/testimonials/:id?` | Approve / reject / delete |
| POST/PUT/DELETE | `/admin/coupons/:id?` | Coupon CRUD |
| POST | `/admin/uploads/sign` | Signed Cloudinary upload params |
| DELETE | `/admin/uploads/:publicId` | Delete image from Cloudinary |

### 8.5 Data Models (MongoDB / Mongoose)

```text
Product
  name, slug(unique), description, shortDescription
  category(ref), tags[]
  price, compareAtPrice, currency("INR")
  weightOptions[{ label, price, stock, sku }]     // e.g. 250g / 500g / 1kg
  images[{ url, publicId, alt }]
  stock, isFeatured, isPublished
  ingredients, shelfLife, spiceLevel, isVeg
  seo{ title, description }
  ratingAvg, ratingCount
  timestamps
  indexes: slug, category, text(name, tags), isPublished

Category      name, slug, image, order, isActive

BlogPost
  title, slug(unique), excerpt, content(HTML or Markdown, sanitized)
  coverImage{url, publicId, alt}
  gallery[{url, publicId, alt, caption}]
  affiliateLinks[{ label, url, merchant, imageUrl }]
  tags[], category, readingTime
  status("draft"|"published"), publishedAt
  seo{ title, description, ogImage }

Order
  orderNumber, customer{ name, email, phone }
  shippingAddress{ line1, line2, city, state, pincode, country }
  items[{ product, name, image, price, qty, weightLabel }]    // price snapshot
  subtotal, shipping, discount, total, coupon
  payment{ razorpayOrderId, razorpayPaymentId, signature, status, method }
  status("pending"|"paid"|"packed"|"shipped"|"delivered"|"cancelled"|"refunded")
  tracking{ carrier, trackingId, url }, notes
  timestamps

Testimonial
  name, city, rating(1-5), message
  type("review"|"suggestion"), photo (optional)
  status("pending"|"approved"|"rejected"), createdAt

Coupon        code, type(percent|flat), value, minOrder, maxDiscount, expiresAt, usageLimit, usedCount, isActive
Subscriber    email(unique), createdAt
ContactMsg    name, email, message, isRead
AuditLog      action, entity, entityId, ip, createdAt   // admin actions
Settings      shippingFee, freeShippingAbove, announcement, socials, fssai
```

---

## 9. Hidden Admin: Security Design

> Hiding a URL is **obscurity, not security**. Treat the hidden path as one extra layer on top of real authentication.

1. **Hidden path:** value from `ADMIN_PATH` env; unknown routes return 404; not in sitemap/robots/links; `noindex`.
2. **Credentials:** unique `ADMIN_ID` + password. Password stored only as a **bcrypt hash** in env/DB (cost ≥ 12). Single admin account.
3. **Session:** JWT stored in an **httpOnly, Secure, SameSite=Lax** cookie (never localStorage), short expiry (e.g. 1 day), logout clears cookie.
4. **Brute-force protection:** 5 attempts per 15 minutes per IP, progressive delay and temporary lock; generic error message ("Invalid credentials").
5. **Every admin API** passes through `requireAdmin` middleware, not only the UI.
6. **CSRF:** SameSite cookies plus a custom header check (`X-Requested-With`) on state-changing requests.
7. **Recommended upgrade:** TOTP 2FA (Google Authenticator) for admin login.
8. **Audit log** of every create/update/delete.
9. **Sanitisation:** blog HTML cleaned with `sanitize-html` / `DOMPurify`; allow only safe tags.
10. **Bootstrap:** a one-time script `npm run create-admin` generates the bcrypt hash; do not build a public register route.

---

## 10. Razorpay Payment Flow

```mermaid
sequenceDiagram
    participant C as Customer (Next.js)
    participant B as Backend (Render)
    participant R as Razorpay
    C->>B: POST /orders (cart, address)
    B->>B: Recalculate prices from DB (never trust client)
    B->>R: Create order (amount in paise)
    R-->>B: razorpay_order_id
    B-->>C: order + razorpay_order_id
    C->>R: Open Checkout (lazy-loaded script)
    R-->>C: payment_id + signature
    C->>B: POST /payments/verify
    B->>B: HMAC SHA256 signature check
    B-->>C: Success, order marked paid
    R->>B: Webhook payment.captured (backup / source of truth)
    B->>B: Idempotent update, reduce stock, send email
```

**Rules**
- Amount is always computed on the server from DB prices and coupon, then multiplied by 100 (paise).
- Verify `razorpay_signature` with `RAZORPAY_KEY_SECRET`; verify the webhook with `RAZORPAY_WEBHOOK_SECRET` using the **raw request body**.
- Webhook handler is **idempotent** (ignore already-paid orders).
- Reduce stock only after confirmed payment; handle failed/abandoned payments (auto-expire pending orders after 30 min).
- Support refunds from the admin panel via Razorpay refund API.
- Use test keys in dev; switch via env only.

---

## 11. Cloudinary Image Pipeline
- Admin picks a file → frontend requests `POST /admin/uploads/sign` → uploads **directly to Cloudinary** (keeps large files off Render) → saves returned `secure_url` and `public_id` through the product/blog API.
- Restrict file types (jpg, png, webp), max size (e.g. 5 MB), and folder (`tasteiy/products`, `tasteiy/blogs`).
- Delivery uses `f_auto,q_auto,w_<size>`; configure `next.config.js` `images.remotePatterns` for `res.cloudinary.com`.
- Always delete the Cloudinary asset when a product/blog/image is removed (avoid orphaned files).
- Generate blur placeholders (`e_blur:1000,q_1,w_20`) for smooth image loading.

---

## 12. Blog Module (Admin write, public read)
- Admin editor: title, slug, cover image, rich text (Tiptap or similar, **lazy-loaded**), image/gallery uploads with captions and alt text, tags, SEO fields, draft/publish toggle, scheduled publish.
- **Affiliate links:** admin can insert affiliate blocks or buttons (label, URL, merchant, image). Render with `rel="sponsored nofollow noopener noreferrer" target="_blank"`.
- Show an **affiliate disclosure** banner on posts that contain affiliate links (legal and trust requirement).
- Public: blog list with category/tag filters, search, reading time, share buttons, related posts, table of contents, `Article` JSON-LD. **No comment system or write access for visitors.**
- Content ideas: history of snacks, regional specialities, recipes, festival foods, health benefits, storage tips.
- On publish/update, call Next's on-demand revalidation (`/api/revalidate?secret=REVALIDATE_SECRET`).

---

## 13. Testimonials and Suggestions
- Public form: name, city, rating, message, type (**Review** or **Suggestion/Idea**), optional photo, plus a honeypot field and rate limit against spam.
- Submissions are saved as `pending`; **only admin-approved reviews display publicly**. Suggestions can remain private (admin-only inbox) or be showcased at the admin's choice.
- Admin actions: approve, reject, delete, feature on the landing page.
- Home page shows approved testimonials in a carousel; `/testimonials` shows all with pagination; aggregate rating added to schema markup.
- Optional: mark "Verified Buyer" when the email matches a paid order.

---

## 14. Additional Features Recommended (Senior Developer Suggestions)

### Must-have (add in v1)
| Feature | Why |
|---|---|
| **Order confirmation + status emails** (Resend / Brevo / Nodemailer) | Customer trust, fewer support calls |
| **Shipping charge rules + pincode serviceability check** | Prevent unprofitable orders |
| **Coupons / discount codes** | Marketing and festival offers |
| **Stock management + "Out of stock" / low-stock alerts** | Avoid overselling |
| **Search + filters + sorting** | Better product discovery |
| **Legal pages:** Privacy, Terms, Refund/Return, Shipping policy | **Required by Razorpay for activation** |
| **FSSAI licence number in footer/product pages** | Legal requirement for food sellers in India |
| **Guest checkout** (no forced signup) | Higher conversion |
| **Order tracking page** | Reduces "where is my order" messages |
| **404 page, error boundaries, Cookie/consent banner** | Polish and compliance |
| **Google Analytics + Search Console + Meta Pixel** | Measure traffic and ads |
| **Image alt-text enforcement and sitemap** | SEO |
| **Database backups** (Atlas scheduled) | Disaster recovery |

### Should-have (v1.1)
- **WhatsApp order/support button** (very effective for Indian food stores)
- **Wishlist and customer accounts** (optional login via email OTP)
- **Product reviews tied to purchase**
- **Combo packs / gift hampers / festival bundles**
- **Invoice PDF generation (GST-ready)**
- **Abandoned cart reminder emails**
- **Related products + "Frequently bought together"**
- **Newsletter** with admin export
- **PWA support** (installable, offline shell)
- **Admin dashboard charts:** revenue, top products, orders by status
- **Bulk product import/export (CSV)**
- **Multi-language (English + regional)** if audience requires it

### Later
- Subscription boxes, loyalty points, referral codes, Instagram feed embed, multi-admin roles, wholesale/B2B pricing, international shipping.

---

## 15. Cross-Cutting Concerns

**Security:** HTTPS everywhere, Helmet headers, strict CORS from env, Mongo sanitisation, Zod validation on every input, no secrets in repo (`.env` in `.gitignore`), `npm audit` in CI, dependency pinning.

**Error handling:** Central error middleware returns `{ success:false, message, code }`; never leak stack traces in production.

**API response shape:** `{ success: true, data, meta? }` (pagination in `meta`).

**Logging and monitoring:** `pino` logs, Sentry (frontend + backend), UptimeRobot on `/api/health`.

**Caching:** ISR on the frontend, `Cache-Control` / ETag on public GET endpoints, Mongo indexes on all filtered fields.

**Pagination:** Always server-side (`page`, `limit`, hard max of 50).

**Code quality:** TypeScript on frontend (and shared package), ESLint + Prettier, Husky pre-commit, conventional commits.

---

## 16. Deployment Plan

### Backend → Render.com
- Web Service, root directory `apps/api`, build `npm install`, start `node src/server.js`.
- Add all backend env variables in the Render dashboard; set health check path `/api/v1/health`.
- Configure Razorpay webhook URL: `https://<render-url>/api/v1/payments/webhook`.
- MongoDB Atlas: allow Render's outbound IPs (or `0.0.0.0/0` with strong credentials, if on the free tier).
- Use a custom domain `api.tasteiy.com` (CNAME to Render) so cookies share the `.tasteiy.com` domain.

### Frontend → Hostinger
- Node.js hosting: `npm run build`, start with `next start` (or upload the standalone build output: `output: "standalone"`).
- Set frontend env vars in the Hostinger panel; point `tasteiy.com` and `www` DNS there.
- Force HTTPS and redirect `www` → non-www (or the reverse) for SEO consistency.

### Cookie and CORS notes
Frontend `tasteiy.com` and API `api.tasteiy.com` share a parent domain. Use `COOKIE_DOMAIN=.tasteiy.com`, `Secure`, `SameSite=Lax`, and `credentials: "include"` on fetch. Without the custom API domain, cross-site cookies would break in modern browsers.

### CI/CD
GitHub repo → GitHub Actions (lint, type-check, test) → Render auto-deploy on `main`; Hostinger via Git deploy or manual build upload.

---

## 17. Delivery Phases (Task Breakdown for the Coding Agent)

| Phase | Deliverables |
|---|---|
| **0. Setup** | Monorepo, env validation, ESLint/Prettier, Tailwind + daisyUI theme, fonts, Mongo + Cloudinary connections, health route |
| **1. Backend core** | Models, product/category CRUD, admin auth (hidden), rate limiting, upload signing, error handling |
| **2. Admin panel** | Hidden login, dashboard, product CRUD with image upload, category CRUD, skeletons and toasts |
| **3. Storefront** | Landing page, shop, product detail, search/filter, SEO metadata, sitemap, lazy loading |
| **4. Cart and checkout** | Cart store, checkout form, Razorpay integration, verify + webhook, order pages, emails |
| **5. Blog** | Admin editor with affiliate links and gallery, public blog pages, JSON-LD |
| **6. Testimonials** | Public form, moderation in admin, carousel on landing page |
| **7. Hardening** | Coupons, legal pages, analytics, Sentry, security review, Lighthouse > 90, load test |
| **8. Launch** | Production env, DNS, Razorpay live keys, backups, uptime monitor |

### Definition of Done (each feature)
- Validated inputs (Zod), error and loading states (skeleton + toast), mobile responsive.
- No hardcoded config; all values come from `.env`.
- Lighthouse performance and SEO ≥ 90 on public pages.
- Admin routes protected both in UI and API.

---

## 18. Instructions to the Coding Agent (Summary)

1. Build a **monorepo** exactly as in section 4; use **JavaScript/TypeScript** consistently (TypeScript preferred for `web` and `shared`).
2. **Never hardcode** URLs, keys, admin path or limits; read from `.env` via the validated config.
3. Use **Next.js App Router** with ISR for products/blogs; set metadata and JSON-LD on all public pages.
4. Use the **`tasteiy` daisyUI theme** and fonts defined in section 6.
5. Implement **lazy loading, skeleton loaders, react-hot-toast, and rate limiting** as specified in sections 7.4 and 8.3.
6. Admin lives **only** at `/${ADMIN_PATH}`; all other guesses return 404. Auth via httpOnly JWT cookie and bcrypt hash.
7. All prices are computed **server-side**; payment verified via signature and webhook.
8. Images go to **Cloudinary**; store `url` + `publicId`; delete on removal.
9. Blog is **admin-write, public-read**; affiliate links use `rel="sponsored nofollow"` and show a disclosure.
10. Testimonials require **admin approval** before display.
11. Provide `.env.example` files, a README with setup + deploy steps, and a seed script with sample products.
