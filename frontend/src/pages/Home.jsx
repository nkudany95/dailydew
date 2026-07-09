import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, mediaUrl } from "../api.js";
import ProductCard from "../components/ProductCard.jsx";

export default function Home({ settings }) {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [marqueeProducts, setMarqueeProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [cats, featuredProducts] = await Promise.all([
          api.getCategories(),
          api.getProducts({ is_featured: true }),
        ]);

        const resolvedFeatured = featuredProducts.results || featuredProducts;
        setCategories(cats);
        setFeatured(resolvedFeatured);

        const picks = await Promise.all(
          cats.map(async (cat) => {
            const productsResponse = await api.getProducts({ category__slug: cat.slug });
            const items = productsResponse.results || productsResponse;
            return items[0] ? { ...items[0], categoryName: cat.name } : null;
          })
        );

        setMarqueeProducts(picks.filter(Boolean));
      } catch {
        setError("Could not load the store right now. Please try again shortly.");
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Your glow, made simple.</h1>
        <p className="tagline">
          {settings?.tagline_extra ||
            "Natural skincare, body treats & self-care — sourced from Rwanda, Europe, Asia and the USA."}
        </p>
        <div className="hero-cta">
          <Link to="/shop" className="btn btn-primary">Shop Now</Link>
          <Link to="/contact" className="btn btn-outline">Contact Us</Link>
        </div>
      </section>

      <section className="section container">
        <h2 className="section-title">Shop by Category</h2>
        <p className="section-subtitle">Find exactly what your skin and body need.</p>
        {loading && <div className="loading">Loading categories…</div>}
        {error && <div className="error-msg">{error}</div>}
        <div className="grid">
          {categories.map((cat) => (
            <Link to={`/shop?category=${cat.slug}`} className="category-card" key={cat.id}>
              <div className="img-wrap">
                {cat.image ? (
                  <img src={mediaUrl(cat.image)} alt={cat.name} />
                ) : (
                  <div className="placeholder-icon">🌿</div>
                )}
              </div>
              <div className="info">
                <h3>{cat.name}</h3>
                <p>{cat.subcategories.length} sub-categories</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {marqueeProducts.length > 0 && (
        <section className="section container">
          <h2 className="section-title">Fresh picks by category</h2>
          <p className="section-subtitle">One featured product from each category, moving gently from right to left.</p>
          <div className="moving-products-rail">
            <div className="moving-products-track">
              {[...marqueeProducts, ...marqueeProducts].map((p, index) => (
                <Link to={`/product/${p.slug}`} className="moving-product-card" key={`${p.id}-${index}`}>
                  <div className="moving-product-image">
                    {p.main_image ? (
                      <img src={mediaUrl(p.main_image)} alt={p.name} />
                    ) : (
                      <div className="placeholder-icon">🧴</div>
                    )}
                  </div>
                  <div className="moving-product-body">
                    <span className="moving-product-category">{p.categoryName}</span>
                    <h3>{p.name}</h3>
                    <div className="price">{p.price} {p.currency}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="section container">
          <h2 className="section-title">Featured Products</h2>
          <p className="section-subtitle">Loved by our Daily Dew community.</p>
          <div className="grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} settings={settings} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
