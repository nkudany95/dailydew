import React from "react";
import { Link } from "react-router-dom";

export default function Footer({ settings }) {
  const email = settings?.contact_email || "info@dailydew.rw";
  const phone = settings?.contact_phone || "+250790137327";

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>Daily Dew</h4>
            <p>{settings?.tagline || "Your glow, made simple."}</p>
          </div>
          <div>
            <h4>Shop</h4>
            <Link to="/shop">All products</Link><br />
            <Link to="/cart">Cart</Link>
          </div>
          <div>
            <h4>Contact</h4>
            <p>{email}</p>
            <p>{phone}</p>
          </div>
          <div>
            <h4>Payments</h4>
            <p>WhatsApp ordering, cash & bank transfer available now.</p>
            <div className="payment-badges">
              <span className="payment-badge">MTN MoMo — coming soon</span>
              <span className="payment-badge">Airtel Money — coming soon</span>
              <span className="payment-badge">Visa / Mastercard — coming soon</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} Daily Dew. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
