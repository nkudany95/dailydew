import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminApi, mediaUrl } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

export default function Products() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  function load() {
    setLoading(true);
    adminApi
      .getProducts()
      .then((data) => setProducts(data.results || data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleDelete() {
    try {
      await adminApi.deleteProduct(deleteTarget.id);
      showToast("Product deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast(err.message, "error");
      setDeleteTarget(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>Everything you sell, all in one place.</p>
        </div>
        <Link to="/products/new" className="btn btn-primary">+ Add New Product</Link>
      </div>

      <input
        className="search-bar"
        placeholder="🔍 Search products by name…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <div className="loading-state">Loading products…</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          <p>{products.length === 0 ? "You haven't added any products yet." : "No products match your search."}</p>
          {products.length === 0 && (
            <Link to="/products/new" className="btn btn-primary">+ Add your first product</Link>
          )}
        </div>
      )}

      {filtered.length > 0 && (
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} style={{ cursor: "pointer" }}>
                <td onClick={() => navigate(`/products/${p.id}`)}>
                  {p.main_image ? (
                    <img src={mediaUrl(p.main_image)} alt={p.name} className="table-thumb" />
                  ) : (
                    <div className="table-thumb" />
                  )}
                </td>
                <td onClick={() => navigate(`/products/${p.id}`)}>
                  <strong>{p.name}</strong>
                  {p.is_featured && <span className="badge badge-active" style={{ marginLeft: 8 }}>Featured</span>}
                </td>
                <td onClick={() => navigate(`/products/${p.id}`)}>
                  {p.category_name}
                  {p.subcategory_name ? ` / ${p.subcategory_name}` : ""}
                </td>
                <td onClick={() => navigate(`/products/${p.id}`)}>{p.price} {p.currency}</td>
                <td onClick={() => navigate(`/products/${p.id}`)}>
                  {p.stock === 0 ? (
                    <span className="badge badge-danger">Out of stock</span>
                  ) : p.stock <= 5 ? (
                    <span className="badge badge-warn">{p.stock} left</span>
                  ) : (
                    p.stock
                  )}
                </td>
                <td onClick={() => navigate(`/products/${p.id}`)}>
                  <span className={`badge ${p.is_active ? "badge-active" : "badge-inactive"}`}>
                    {p.is_active ? "Visible" : "Hidden"}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => navigate(`/products/${p.id}`)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete "${deleteTarget?.name}"?`}
        message="This will remove the product from your store permanently. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
