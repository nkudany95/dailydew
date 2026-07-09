import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";

export default function Shop({ settings }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "";
  const activeSubcategory = searchParams.get("subcategory") || "";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (activeCategory) params["category__slug"] = activeCategory;
    if (activeSubcategory) params["subcategory__slug"] = activeSubcategory;
    api
      .getProducts(params)
      .then((data) => setProducts(data.results || data))
      .catch(() => setError("Could not load products right now."))
      .finally(() => setLoading(false));
  }, [activeCategory, activeSubcategory]);

  const currentCategory = categories.find((c) => c.slug === activeCategory);

  function selectCategory(slug) {
    if (slug === activeCategory) {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  }

  function selectSubcategory(slug) {
    if (slug === activeSubcategory) {
      setSearchParams({ category: activeCategory });
    } else {
      setSearchParams({ category: activeCategory, subcategory: slug });
    }
  }

  return (
    <div className="section container">
      <h1 className="section-title">Shop All Products</h1>
      <p className="section-subtitle">Your glow, made simple.</p>

      <div className="filter-bar">
        <button
          className={`filter-chip ${!activeCategory ? "active" : ""}`}
          onClick={() => setSearchParams({})}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`filter-chip ${activeCategory === cat.slug ? "active" : ""}`}
            onClick={() => selectCategory(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {currentCategory && currentCategory.subcategories.length > 0 && (
        <div className="filter-bar">
          {currentCategory.subcategories.map((sub) => (
            <button
              key={sub.id}
              className={`filter-chip ${activeSubcategory === sub.slug ? "active" : ""}`}
              onClick={() => selectSubcategory(sub.slug)}
            >
              {sub.name}
            </button>
          ))}
        </div>
      )}

      {loading && <div className="loading">Loading products…</div>}
      {error && <div className="error-msg">{error}</div>}
      {!loading && products.length === 0 && (
        <div className="empty-state">No products found in this category yet — check back soon!</div>
      )}

      <div className="grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} settings={settings} />
        ))}
      </div>
    </div>
  );
}
