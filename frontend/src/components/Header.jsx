import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Header({ settings }) {
  const { totalItems } = useCart();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="logo">
          Daily <span>Dew</span>
        </Link>
        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <div className="header-actions">
          <Link to="/cart" className="cart-btn">
            🛍 Cart
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
