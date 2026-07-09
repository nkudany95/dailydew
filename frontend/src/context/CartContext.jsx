import React, { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "dailydew_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(product, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.slug === product.slug);
      if (existing) {
        return prev.map((i) =>
          i.slug === product.slug ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          slug: product.slug,
          name: product.name,
          price: product.price,
          currency: product.currency,
          quantity,
        },
      ];
    });
  }

  function updateQuantity(slug, quantity) {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.slug !== slug)
        : prev.map((i) => (i.slug === slug ? { ...i, quantity } : i))
    );
  }

  function removeItem(slug) {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalsByCurrency = items.reduce((acc, i) => {
    acc[i.currency] = (acc[i.currency] || 0) + i.price * i.quantity;
    return acc;
  }, {});

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQuantity, removeItem, clearCart, totalItems, totalsByCurrency }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

/**
 * Builds a wa.me link with a pre-filled order message, and opens WhatsApp.
 * whatsappNumber must be digits only with country code, e.g. "250790137327".
 */
export function buildWhatsAppOrderLink({ whatsappNumber, intro, items, customerNote = "" }) {
  const lines = [intro || "Hello Daily Dew! I'd like to order:", ""];
  items.forEach((i) => {
    lines.push(`• ${i.name} x${i.quantity} — ${i.price} ${i.currency} each`);
  });
  const totalsByCurrency = items.reduce((acc, i) => {
    acc[i.currency] = (acc[i.currency] || 0) + i.price * i.quantity;
    return acc;
  }, {});
  lines.push("");
  Object.entries(totalsByCurrency).forEach(([currency, total]) => {
    lines.push(`Subtotal (${currency}): ${total}`);
  });
  if (customerNote) {
    lines.push("", `Note: ${customerNote}`);
  }
  lines.push("", "My name: ", "Delivery location: ");

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${whatsappNumber}?text=${text}`;
}

export function buildSingleProductWhatsAppLink({ whatsappNumber, intro, product }) {
  return buildWhatsAppOrderLink({
    whatsappNumber,
    intro,
    items: [{ name: product.name, quantity: 1, price: product.price, currency: product.currency }],
  });
}
