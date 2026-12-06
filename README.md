# Tasteiy.com — Traditional Indian Snacks & Sweets Platform

A full-stack monorepo for **Tasteiy**, built with **Next.js (App Router)**, **Tailwind CSS + daisyUI**, **Node.js + Express**, **MongoDB Atlas**, **Cloudinary**, **Razorpay**, and **Zod**.

---

## Monorepo Structure

```text
tasteiy/
├── apps/
│   ├── web/        # Next.js 14 App Router storefront & hidden admin (Hostinger)
│   └── api/        # Node.js + Express REST API (Render.com)
├── packages/
│   └── shared/     # Shared Zod schemas, TypeScript types, and utilities
└── package.json    # npm workspaces root
```

---

## Local Setup

### 1. Install dependencies
```bash
npm install
npm run build:shared
```

### 2. Configure environment variables
Copy the `.env.example` files and fill in your credentials:
- `apps/api/.env.example` → `apps/api/.env`
- `apps/web/.env.example` → `apps/web/.env`

> **Important:** `ADMIN_PATH` in `apps/web/.env` must NOT be prefixed with `NEXT_PUBLIC_`. Keep it secret; all decoy routes (`/admin`, `/dashboard`, `/wp-admin`) return `404`.

### 3. Generate Admin Credentials (bcrypt + optional TOTP 2FA)
```bash
npm run create-admin
```
Paste the generated `ADMIN_ID`, `ADMIN_PASSWORD_HASH`, and (optionally) `ADMIN_TOTP_SECRET` into `apps/api/.env`.

### 4. Seed Sample Data (Categories, Snacks, Blogs, Coupons, Testimonials, Settings)
```bash
npm run seed
```

### 5. Run Development Servers
```bash
npm run dev
```
- Storefront: `http://localhost:3000`
- Hidden Admin: `http://localhost:3000/<your-ADMIN_PATH>/login`
- API Health: `http://localhost:5000/api/v1/health`

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run Express API and Next.js storefront concurrently |
| `npm run build:shared` | Compile `@tasteiy/shared` Zod schemas and types |
| `npm run build` | Build shared package + production Next.js standalone build |
| `npm run lint` | Typecheck shared package + lint API and Web |
| `npm run typecheck` | Typecheck shared package and Next.js frontend |
| `npm test` | Run API & Web unit/integration tests |
| `npm run create-admin` | Generate bcrypt hash + optional 2FA secret for admin |
| `npm run seed` | Seed sample products, categories, blogs, coupons & testimonials |

---

## Deployment Guide

### Backend → Render.com
1. Create a **Web Service** pointing to `apps/api` (or monorepo root with build `npm install && npm run build:shared`, start `node apps/api/src/server.js`).
2. Add all variables from `apps/api/.env.example` in the Render dashboard.
3. Set Health Check Path to `/api/v1/health`.
4. Add custom domain `api.tasteiy.com` (CNAME to Render) and set `COOKIE_DOMAIN=.tasteiy.com` so `httpOnly` admin cookies work across `tasteiy.com` and `api.tasteiy.com`.
5. Configure Razorpay Webhook URL: `https://api.tasteiy.com/api/v1/payments/webhook` for `payment.captured`, `payment.failed`, and `refund.processed`.

### Frontend → Hostinger (Node.js Web App / VPS)
1. Set all environment variables from `apps/web/.env.example` in the Hostinger panel (including `ADMIN_PATH` and matching `REVALIDATE_SECRET`).
2. Run `npm install && npm run build`.
3. Start with `npm --workspace=@tasteiy/web run start` (or run the standalone build output).
4. Point `tasteiy.com` and `www.tasteiy.com` DNS to Hostinger with HTTPS enabled.
