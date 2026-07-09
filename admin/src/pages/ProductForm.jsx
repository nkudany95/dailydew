import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { adminApi, mediaUrl } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import ImageInput from "../components/ImageInput.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

const ORIGIN_OPTIONS = [
  { value: "RW", label: "Rwanda" },
  { value: "EU", label: "Europe" },
  { value: "AS", label: "Asia" },
  { value: "US", label: "USA" },
  { value: "OT", label: "Other" },
];

const emptyForm = {
  name: "",
  category: "",
  subcategory: "",
  short_description: "",
  description: "",
  price: "",
  currency: "RWF",
  compare_at_price: "",
  origin: "RW",
  stock: "0",
  is_active: true,
  is_featured: false,
};

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [mainImageFile, setMainImageFile] = useState(null);
  const [currentMainImage, setCurrentMainImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [newGalleryFiles, setNewGalleryFiles] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [deleteImageTarget, setDeleteImageTarget] = useState(null);

  useEffect(() => {
    adminApi.getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    adminApi.getProduct(id).then((p) => {
      setForm({
        name: p.name,
        category: p.category || "",
        subcategory: p.subcategory || "",
        short_description: p.short_description || "",
        description: p.description || "",
        price: p.price,
        currency: p.currency,
        compare_at_price: p.compare_at_price || "",
        origin: p.origin,
        stock: p.stock,
        is_active: p.is_active,
        is_featured: p.is_featured,
      });
      setCurrentMainImage(p.main_image);
      setGalleryImages(p.gallery_images || []);
      setLoading(false);
    });
  }, [id, isEdit]);

  const selectedCategory = categories.find((c) => String(c.id) === String(form.category));
  const availableSubcategories = selectedCategory?.subcategories || [];

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleCategoryChange(value) {
    setForm((prev) => ({ ...prev, category: value, subcategory: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.category) {
      showToast("Please choose a category for this product.", "error");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("category", form.category);
      if (form.subcategory) fd.append("subcategory", form.subcategory);
      fd.append("short_description", form.short_description);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("currency", form.currency);
      if (form.compare_at_price) fd.append("compare_at_price", form.compare_at_price);
      fd.append("origin", form.origin);
      fd.append("stock", form.stock);
      fd.append("is_active", form.is_active ? "true" : "false");
      fd.append("is_featured", form.is_featured ? "true" : "false");
      if (mainImageFile) fd.append("main_image", mainImageFile);

      let productId = id;
      if (isEdit) {
        await adminApi.updateProduct(id, fd);
        showToast("Product updated!");
      } else {
        const created = await adminApi.createProduct(fd);
        productId = created.id;
        showToast("Product added!");
      }

      // Upload any newly added gallery images
      for (const file of newGalleryFiles) {
        const galleryFd = new FormData();
        galleryFd.append("product", productId);
        galleryFd.append("image", file);
        await adminApi.addProductImage(galleryFd);
      }

      navigate("/products");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  function handleAddGalleryFile(e) {
    const files = Array.from(e.target.files || []);
    setNewGalleryFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  }

  async function handleDeleteGalleryImage() {
    try {
      await adminApi.deleteProductImage(deleteImageTarget.id);
      setGalleryImages((prev) => prev.filter((g) => g.id !== deleteImageTarget.id));
      showToast("Photo removed.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleteImageTarget(null);
    }
  }

  if (loading) return <div className="loading-state">Loading product…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isEdit ? "Edit Product" : "Add New Product"}</h1>
          <p>Fill in the details below — customers will see exactly this on your store.</p>
        </div>
        <Link to="/products" className="btn btn-outline">← Back to Products</Link>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Basic Info</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Product name</label>
              <input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="e.g. Vitamin C Serum" required />
            </div>
            <div className="form-field">
              <label>Short tagline (optional)</label>
              <input value={form.short_description} onChange={(e) => updateField("short_description", e.target.value)} placeholder="e.g. Brightens & evens skin tone" />
            </div>
          </div>
          <div className="form-field" style={{ marginTop: 16 }}>
            <label>Full description</label>
            <textarea rows={4} value={form.description} onChange={(e) => updateField("description", e.target.value)} placeholder="Describe the product, how to use it, key ingredients…" />
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Category</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Category</label>
              <select value={form.category} onChange={(e) => handleCategoryChange(e.target.value)} required>
                <option value="">Choose a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {categories.length === 0 && (
                <p className="field-help">You don't have any categories yet. <Link to="/categories">Create one first</Link>.</p>
              )}
            </div>
            <div className="form-field">
              <label>Sub-category (optional)</label>
              <select
                value={form.subcategory}
                onChange={(e) => updateField("subcategory", e.target.value)}
                disabled={!form.category || availableSubcategories.length === 0}
              >
                <option value="">No sub-category</option>
                {availableSubcategories.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Pricing & Origin</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Price</label>
              <input type="number" step="0.01" min="0" value={form.price} onChange={(e) => updateField("price", e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Currency</label>
              <select value={form.currency} onChange={(e) => updateField("currency", e.target.value)}>
                <option value="RWF">RWF</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <div className="form-field">
              <label>Original price (optional — shows as a discount)</label>
              <input type="number" step="0.01" min="0" value={form.compare_at_price} onChange={(e) => updateField("compare_at_price", e.target.value)} placeholder="Leave blank if not on sale" />
            </div>
            <div className="form-field">
              <label>Where is it from?</label>
              <select value={form.origin} onChange={(e) => updateField("origin", e.target.value)}>
                {ORIGIN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>How many in stock?</label>
              <input type="number" min="0" value={form.stock} onChange={(e) => updateField("stock", e.target.value)} required />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Photos</h3>
          <ImageInput
            label="Main photo"
            currentImageUrl={currentMainImage ? mediaUrl(currentMainImage) : null}
            onChange={setMainImageFile}
            helpText="This is the photo customers see first."
          />

          <div style={{ marginTop: 24 }}>
            <label>Extra photos (optional)</label>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
              {galleryImages.map((g) => (
                <div key={g.id} style={{ position: "relative" }}>
                  <img src={mediaUrl(g.image)} alt="" style={{ width: 80, height: 80, borderRadius: 10, objectFit: "cover" }} />
                  <button
                    type="button"
                    onClick={() => setDeleteImageTarget(g)}
                    style={{ position: "absolute", top: -8, right: -8, background: "var(--danger)", color: "white", border: "none", borderRadius: "50%", width: 22, height: 22, fontSize: 12 }}
                  >✕</button>
                </div>
              ))}
              {newGalleryFiles.map((f, idx) => (
                <img key={idx} src={URL.createObjectURL(f)} alt="" style={{ width: 80, height: 80, borderRadius: 10, objectFit: "cover", opacity: 0.7 }} />
              ))}
            </div>
            <label className="btn btn-outline btn-sm" style={{ display: "inline-flex" }}>
              + Add extra photos
              <input type="file" accept="image/*" multiple onChange={handleAddGalleryFile} style={{ display: "none" }} />
            </label>
            {!isEdit && newGalleryFiles.length > 0 && (
              <p className="field-help">Extra photos will be uploaded once you save this product.</p>
            )}
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Visibility</h3>
          <div className="checkbox-field" style={{ marginBottom: 12 }}>
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={(e) => updateField("is_active", e.target.checked)} />
            <label htmlFor="is_active">Show this product to customers now</label>
          </div>
          <div className="checkbox-field">
            <input type="checkbox" id="is_featured" checked={form.is_featured} onChange={(e) => updateField("is_featured", e.target.checked)} />
            <label htmlFor="is_featured">Feature this product on the home page</label>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Add Product"}
          </button>
          <Link to="/products" className="btn btn-outline">Cancel</Link>
        </div>
      </form>

      <ConfirmDialog
        open={!!deleteImageTarget}
        title="Remove this photo?"
        message="This photo will be removed from the product."
        onConfirm={handleDeleteGalleryImage}
        onCancel={() => setDeleteImageTarget(null)}
      />
    </div>
  );
}
