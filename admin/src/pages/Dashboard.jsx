import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.dashboard().then(setStats).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.username || "there"} 👋</h1>
          <p>Here's how your store is looking today.</p>
        </div>
        <Link to="/products/new" className="btn btn-primary">+ Add New Product</Link>
      </div>

      {loading && <div className="loading-state">Loading your store overview…</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.total_products}</div>
            <div className="stat-label">Total Products</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.active_products}</div>
            <div className="stat-label">Visible to Customers</div>
          </div>
          <div className={`stat-card ${stats.out_of_stock > 0 ? "warn" : ""}`}>
            <div className="stat-value">{stats.out_of_stock}</div>
            <div className="stat-label">Out of Stock</div>
          </div>
          <div className={`stat-card ${stats.low_stock > 0 ? "warn" : ""}`}>
            <div className="stat-value">{stats.low_stock}</div>
            <div className="stat-label">Running Low (≤ 5 left)</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.total_categories}</div>
            <div className="stat-label">Categories</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.total_subcategories}</div>
            <div className="stat-label">Sub-categories</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.featured_products}</div>
            <div className="stat-label">Featured Products</div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Quick actions</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/products/new" className="btn btn-outline">🧴 Add a Product</Link>
          <Link to="/categories" className="btn btn-outline">🗂️ Manage Categories</Link>
          <Link to="/settings" className="btn btn-outline">⚙️ Update WhatsApp Number</Link>
        </div>
      </div>
    </div>
  );
}
