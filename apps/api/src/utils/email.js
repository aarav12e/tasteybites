import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

let transporter = null;

function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendMail({ to, subject, html, text }) {
  const mailer = getTransporter();
  if (!mailer) {
    logger.debug({ to, subject }, "SMTP not configured — skipping email send");
    return false;
  }
  try {
    await mailer.sendMail({
      from: env.MAIL_FROM,
      to,
      subject,
      text,
      html,
    });
    return true;
  } catch (err) {
    logger.error({ err, to, subject }, "Failed to send email");
    return false;
  }
}

export async function sendOrderConfirmationEmail(order) {
  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.name}${i.weightLabel ? ` (${i.weightLabel})` : ""} × ${i.qty} — ₹${i.price * i.qty}</li>`
    )
    .join("");
  const html = `
    <div style="font-family: sans-serif; color: #3B2416; background: #FFF8EC; padding: 24px;">
      <h2 style="color: #C2391D;">Namaste ${order.customer.name},</h2>
      <p>Thank you for your Tasteiy order <strong>${order.orderNumber}</strong>! Your payment is confirmed.</p>
      <ul>${itemsHtml}</ul>
      <p><strong>Subtotal:</strong> ₹${order.subtotal}<br/>
         <strong>Shipping:</strong> ₹${order.shipping}<br/>
         <strong>Discount:</strong> -₹${order.discount}<br/>
         <strong>Total Paid:</strong> ₹${order.total}</p>
      <p>We are freshly packing your handmade snacks in our heritage kitchen.</p>
      <p>Track anytime at <a href="${env.CLIENT_URL}/order/${order.orderNumber}">${env.CLIENT_URL}/order/${order.orderNumber}</a></p>
    </div>
  `;
  return sendMail({
    to: order.customer.email,
    subject: `Tasteiy Order Confirmed — ${order.orderNumber}`,
    html,
    text: `Thank you for your Tasteiy order ${order.orderNumber}. Total paid: ₹${order.total}.`,
  });
}

export async function sendOrderStatusEmail(order) {
  const trackingLine =
    order.tracking?.trackingId
      ? `<p>Tracking: <strong>${order.tracking.carrier || "Courier"}</strong> — ${order.tracking.trackingId}${order.tracking.url ? ` (<a href="${order.tracking.url}">Track Shipment</a>)` : ""}</p>`
      : "";
  const html = `
    <div style="font-family: sans-serif; color: #3B2416; background: #FFF8EC; padding: 24px;">
      <h2 style="color: #C2391D;">Order Update: ${order.orderNumber}</h2>
      <p>Namaste ${order.customer.name}, your order status is now <strong>${order.status.toUpperCase()}</strong>.</p>
      ${trackingLine}
      <p>View details: <a href="${env.CLIENT_URL}/order/${order.orderNumber}">${env.CLIENT_URL}/order/${order.orderNumber}</a></p>
    </div>
  `;
  return sendMail({
    to: order.customer.email,
    subject: `Tasteiy Order ${order.orderNumber} — ${order.status.toUpperCase()}`,
    html,
    text: `Your Tasteiy order ${order.orderNumber} status is now ${order.status}.`,
  });
}
