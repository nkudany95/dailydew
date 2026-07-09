import React from "react";

export default function Contact({ settings }) {
  const whatsappLink = settings?.whatsapp_number
    ? `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent("Hello Daily Dew!")}`
    : "#";

  return (
    <div className="section container">
      <h1 className="section-title">Get in Touch</h1>
      <p className="section-subtitle">We'd love to help you find your glow.</p>
      <div style={{ maxWidth: 500, margin: "0 auto", textAlign: "center" }}>
        <p><strong>Email:</strong> {settings?.contact_email || "info@dailydew.rw"}</p>
        <p><strong>Phone:</strong> {settings?.contact_phone || "+250790137327"}</p>
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" style={{ marginTop: 20 }}>
          Chat with us on WhatsApp
        </a>
      </div>
    </div>
  );
}
