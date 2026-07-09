import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, mediaUrl } from "../api.js";
import { useCart, buildSingleProductWhatsAppLink } from "../context/CartContext.jsx";

export default function ProductDetail({ settings }) {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    api
      .getProduct(slug)
      .then(setProduct)
      .catch(() => setError("This product could not be found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="loading">Loading product…</div>;
  if (error || !product) return <div className="error-msg">{error || "Product not found."}</div>;

  function handleOrderNow() {
    const link = buildSingleProductWhatsAppLink({
      whatsappNumber: settings?.whatsapp_number,
      intro: settings?.whatsapp_order_intro,
      product: { ...product, name: `${product.name} (x${qty})` },
    });
    window.open(link, "_blank");
  }

  return (
    <div className="section container">
      <p style={{ marginBottom: 20 }}>
        <Link to="/shop">← Back to Shop</Link>
      </p>
      <div className="product-detail">
        <div className="main-image">
          {product.main_image ? (
            <img src={mediaUrl(product.main_image)} alt={product.name} />
          ) : (
            <div className="placeholder-icon" style={{ fontSize: 60, textAlign: "center", paddingTop: 100 }}>
              🧴
            </div>
          )}
        </div>
        <div>
          {product.origin_display && (
            <span className="origin-badge">From {product.origin_display}</span>
          )}
          <h1>{product.name}</h1>
          <p style={{ color: "var(--muted)" }}>{product.short_description}</p>
          <div className="price" style={{ fontSize: 24 }}>
            {product.price} {product.currency}
            {product.compare_at_price && (
              <span className="compare-price">
                {product.compare_at_price} {product.currency}
              </span>
            )}
          </div>

          <div className="qty-selector">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)}>+</button>
          </div>

          <div className="hero-cta">
            <button className="btn btn-outline" onClick={() => addItem(product, qty)}>
              Add to Cart
            </button>
            <button className="btn btn-whatsapp" onClick={handleOrderNow}>
              Order via WhatsApp
            </button>
          </div>

          {product.description && (
            <div style={{ marginTop: 32 }}>
              <h3>Description</h3>
              <p style={{ whiteSpace: "pre-line" }}>{product.description}</p>
            </div>
          )}

          {product.stock <= 0 && (
            <p style={{ color: "#b5502e", marginTop: 16 }}>Currently out of stock — message us on WhatsApp to be notified.</p>
          )}
        </div>
      </div>
    </div>
  );
}
