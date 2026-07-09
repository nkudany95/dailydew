import React from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../api.js";
import { useCart, buildSingleProductWhatsAppLink } from "../context/CartContext.jsx";

export default function ProductCard({ product, settings }) {
  const { addItem } = useCart();

  function handleOrderNow(e) {
    e.preventDefault();
    const link = buildSingleProductWhatsAppLink({
      whatsappNumber: settings?.whatsapp_number,
      intro: settings?.whatsapp_order_intro,
      product,
    });
    window.open(link, "_blank");
  }

  return (
    <div className="product-card">
      <Link to={`/product/${product.slug}`} className="img-wrap">
        {product.main_image ? (
          <img src={mediaUrl(product.main_image)} alt={product.name} />
        ) : (
          <div className="placeholder-icon">🧴</div>
        )}
      </Link>
      <div className="body">
        {product.origin_display && (
          <span className="origin-badge">From {product.origin_display}</span>
        )}
        <h3>
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="price">
          {product.price} {product.currency}
          {product.compare_at_price && (
            <span className="compare-price">
              {product.compare_at_price} {product.currency}
            </span>
          )}
        </div>
        <div className="actions">
          <button className="btn btn-outline" onClick={() => addItem(product, 1)}>
            Add to Cart
          </button>
          <button className="btn btn-whatsapp" onClick={handleOrderNow}>
            Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
