"use client";

import { MessageCircle } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/site";

export function WhatsAppButton() {
  const href = getWhatsAppUrl("Namaste Tasteiy! I have a question about traditional snacks.");
  if (!href) return null;

  return (
    <a
      id="tasteiy-whatsapp-fab"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Tasteiy on WhatsApp"
      className="fixed bottom-20 right-4 md:bottom-5 md:right-5 z-20 btn btn-circle btn-accent text-accent-content shadow-lg hover:scale-105 transition-transform"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
}
