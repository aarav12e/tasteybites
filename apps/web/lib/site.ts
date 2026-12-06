import { publicEnv } from "./env";

/** Builds a clean WhatsApp chat link with optional prefilled message. */
export function getWhatsAppUrl(message?: string): string {
  const number = (publicEnv.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, "");
  if (!number) return "";
  if (!message) return `https://wa.me/${number}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
