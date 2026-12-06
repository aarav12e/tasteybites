"use client";

import { MessageCircle } from "lucide-react";
import { publicEnv } from "@/lib/env";

export function WhatsAppButton() {
  const number = (publicEnv.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, "");
  if (!number) return null;

  const href = `https://wa.me/${number}?text=${encodeURIComponent(
    "Namaste Tasteiy! I have a question about traditional snacks."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Tasteiy on WhatsApp"
      className="fixed bottom-5 right-5 z-40 btn btn-circle btn-accent text-accent-content shadow-lg hover:scale-105 transition-transform"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
}
