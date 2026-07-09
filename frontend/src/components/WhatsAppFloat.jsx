import React from "react";

export default function WhatsAppFloat({ whatsappNumber }) {
  if (!whatsappNumber) return null;
  const link = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    "Hello Daily Dew! I have a question about your products."
  )}`;
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Chat on WhatsApp"
    >
      💬
    </a>
  );
}
