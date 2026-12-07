import assert from "node:assert/strict";
import crypto from "node:crypto";
import { before, describe, it } from "node:test";
import request from "supertest";

// Set required env vars before importing app
process.env.NODE_ENV = "test";
process.env.PORT = "5099";
process.env.CLIENT_URL = "http://localhost:3000";
process.env.ALLOWED_ORIGINS = "http://localhost:3000";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/tasteiy_test";
process.env.JWT_SECRET = "test_jwt_secret_at_least_32_characters_long";
process.env.ADMIN_ID = "test_admin";
process.env.ADMIN_PASSWORD_HASH = "$2a$12$abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGH";
process.env.RAZORPAY_KEY_ID = "rzp_test_key";
process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_123";
process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test_123";

let createApp;
let verifyRazorpayPaymentSignature;
let verifyRazorpayWebhookSignature;
let sanitizeBlogHtml;
let calculateCouponDiscount;
let slugify;

before(async () => {
  ({ createApp } = await import("../src/app.js"));
  ({ verifyRazorpayPaymentSignature, verifyRazorpayWebhookSignature } = await import(
    "../src/config/razorpay.js"
  ));
  ({ sanitizeBlogHtml } = await import("../src/utils/sanitize.js"));
  ({ calculateCouponDiscount, slugify } = await import("@tasteiy/shared"));
});

describe("Tasteiy API security & core helpers", () => {
  it("GET /api/v1/health and /api/health return 200 OK", async () => {
    const app = createApp();
    const res1 = await request(app).get("/api/v1/health");
    assert.equal(res1.status, 200);
    assert.equal(res1.body.success, true);
    assert.equal(res1.body.data.status, "ok");

    const res2 = await request(app).get("/api/health");
    assert.equal(res2.status, 200);
    assert.equal(res2.body.success, true);
  });

  it("Admin routes reject unauthenticated requests", async () => {
    const app = createApp();
    const resGet = await request(app).get("/api/v1/admin/me");
    assert.equal(resGet.status, 401);
    assert.equal(resGet.body.success, false);

    const resCustomers = await request(app).get("/api/v1/admin/customers");
    assert.equal(resCustomers.status, 401);
    assert.equal(resCustomers.body.code, "UNAUTHORIZED");

    const resPost = await request(app)
      .post("/api/v1/admin/products")
      .send({ name: "Test" });
    assert.equal(resPost.status, 403);
    assert.equal(resPost.body.code, "CSRF_FAILED");
  });

  it("Unknown routes return standard JSON 404 shape", async () => {
    const app = createApp();
    const res = await request(app).get("/api/v1/nonexistent-route");
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, "NOT_FOUND");
  });

  it("Verifies Razorpay payment and webhook HMAC signatures accurately", () => {
    const orderId = "order_123";
    const paymentId = "pay_456";
    const sig = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: sig,
      }),
      true
    );
    assert.equal(
      verifyRazorpayPaymentSignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: "invalid_sig",
      }),
      false
    );

    const rawPayload = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const whSig = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawPayload)
      .digest("hex");

    assert.equal(verifyRazorpayWebhookSignature(rawPayload, whSig), true);
    assert.equal(verifyRazorpayWebhookSignature(rawPayload, "wrong"), false);
  });

  it("Sanitizes dangerous HTML tags from blog content", () => {
    const dirty = `<h2>Recipe</h2><script>alert("xss")</script><p onclick="evil()">Safe text</p><a href="https://example.com">Link</a>`;
    const clean = sanitizeBlogHtml(dirty);
    assert.ok(!clean.includes("<script>"));
    assert.ok(!clean.includes("onclick"));
    assert.ok(clean.includes("<h2>Recipe</h2>"));
    assert.ok(clean.includes('rel="noopener noreferrer"'));
  });

  it("Shared helpers compute coupon discounts and slugs accurately", () => {
    assert.equal(slugify("Hand-Twisted Kai Murukku (250g)"), "hand-twisted-kai-murukku-250g");
    assert.equal(
      calculateCouponDiscount(1000, {
        type: "percent",
        value: 15,
        minOrder: 500,
        maxDiscount: 100,
      }),
      100
    );
    assert.equal(
      calculateCouponDiscount(300, {
        type: "flat",
        value: 50,
        minOrder: 500,
      }),
      0
    );
  });
});
