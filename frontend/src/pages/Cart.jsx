import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart, buildWhatsAppOrderLink } from "../context/CartContext.jsx";

export default function Cart({ settings }) {
  const { items, updateQuantity, removeItem, totalsByCurrency, clearCart } = useCart();
  const [note, setNote] = useState("");

  function handleCheckout() {
    const link = buildWhatsAppOrderLink({
      whatsappNumber: settings?.whatsapp_number,
      intro: settings?.whatsapp_order_intro,
      items,
      customerNote: note,
    });
    window.open(link, "_blank");
  }

  if (items.length === 0) {
    return (
      <div className="section container">
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Browse our products and add your favorites.</p>
          <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>
            Go to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section container">
      <h1 className="section-title">Your Cart</h1>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        {items.map((item) => (
          <div className="cart-item" key={item.slug}>
            <div className="thumb" />
            <div className="info">
              <strong>{item.name}</strong>
              <div style={{ color: "var(--muted)", fontSize: 14 }}>
                {item.price} {item.currency} each
              </div>
            </div>
            <div className="qty-selector" style={{ margin: 0 }}>
              <button onClick={() => updateQuantity(item.slug, item.quantity - 1)}>−</button>
              <span>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.slug, item.quantity + 1)}>+</button>
            </div>
            <button className="btn btn-outline" onClick={() => removeItem(item.slug)}>
              Remove
            </button>
          </div>
        ))}

        <div className="cart-summary">
          {Object.entries(totalsByCurrency).map(([currency, total]) => (
            <div key={currency} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span>Subtotal ({currency})</span>
              <strong>{total}</strong>
            </div>
          ))}

          <textarea
            placeholder="Add a note for your order (optional) — e.g. preferred delivery time"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            style={{ width: "100%", marginTop: 16, padding: 12, borderRadius: 10, border: "1px solid rgba(44,42,38,0.15)", fontFamily: "inherit" }}
          />

          <button className="btn btn-whatsapp" style={{ width: "100%", marginTop: 16 }} onClick={handleCheckout}>
            Checkout via WhatsApp
          </button>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 10, textAlign: "center" }}>
            You'll finish your order and payment details on WhatsApp with our team.
            Mobile Money, Airtel Money and Card payments are coming soon.
          </p>
          <button
            onClick={clearCart}
            style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 13, marginTop: 10, textDecoration: "underline" }}
          >
            Clear cart
          </button>
        </div>
      </div>
    </div>
  );
}
