import React, { useEffect, useState } from "react";
import { adminApi, mediaUrl } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ImageInput from "../components/ImageInput.jsx";

function CategoryModal({ category, onClose, onSaved }) {
  const { showToast } = useToast();
  const [name, setName] = useState(category?.name || "");
  const [description, setDescription] = useState(category?.description || "");
  const [isActive, setIsActive] = useState(category ? category.is_active : true);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("description", description);
      fd.append("is_active", isActive ? "true" : "false");
      if (imageFile) fd.append("image", imageFile);

      if (category) {
        await adminApi.updateCategory(category.id, fd);
        showToast("Category updated!");
      } else {
        await adminApi.createCategory(fd);
        showToast("Category added!");
      }
      onSaved();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ width: 440 }}>
        <h3>{category ? "Edit Category" : "Add a New Category"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-field" style={{ marginBottom: 16 }}>
            <label>Category name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Skincare" required />
          </div>
          <div className="form-field" style={{ marginBottom: 16 }}>
            <label>Short description (optional)</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short note about this category" />
          </div>
          <div style={{ marginBottom: 16 }}>
            <ImageInput
              label="Category photo (optional)"
              currentImageUrl={category?.image ? mediaUrl(category.image) : null}
              onChange={setImageFile}
            />
          </div>
          <div className="checkbox-field" style={{ marginBottom: 20 }}>
            <input type="checkbox" id="cat-active" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            <label htmlFor="cat-active">Show this category to customers</label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" style={{ color: "var(--ink)", borderColor: "rgba(44,42,38,0.2)" }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save Category"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SubcategoryModal({ categoryId, subcategory, onClose, onSaved }) {
  const { showToast } = useToast();
  const [name, setName] = useState(subcategory?.name || "");
  const [isActive, setIsActive] = useState(subcategory ? subcategory.is_active : true);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("category", categoryId);
      fd.append("is_active", isActive ? "true" : "false");

      if (subcategory) {
        await adminApi.updateSubcategory(subcategory.id, fd);
        showToast("Sub-category updated!");
      } else {
        await adminApi.createSubcategory(fd);
        showToast("Sub-category added!");
      }
      onSaved();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>{subcategory ? "Edit Sub-category" : "Add a Sub-category"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-field" style={{ marginBottom: 16 }}>
            <label>Sub-category name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Moisturizers" required autoFocus />
          </div>
          <div className="checkbox-field" style={{ marginBottom: 20 }}>
            <input type="checkbox" id="sub-active" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            <label htmlFor="sub-active">Show this sub-category to customers</label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" style={{ color: "var(--ink)", borderColor: "rgba(44,42,38,0.2)" }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Categories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [categoryModal, setCategoryModal] = useState(null); // { mode: 'new'|'edit', category }
  const [subModal, setSubModal] = useState(null); // { categoryId, subcategory }
  const [deleteTarget, setDeleteTarget] = useState(null); // { type, id, name }

  function load() {
    setLoading(true);
    adminApi.getCategories().then(setCategories).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function toggleExpand(id) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleDelete() {
    try {
      if (deleteTarget.type === "category") {
        await adminApi.deleteCategory(deleteTarget.id);
        showToast("Category deleted.");
      } else {
        await adminApi.deleteSubcategory(deleteTarget.id);
        showToast("Sub-category deleted.");
      }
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
          <h1>Categories</h1>
          <p>Organize your products into categories and sub-categories customers can browse.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCategoryModal({ mode: "new" })}>+ Add Category</button>
      </div>

      {loading && <div className="loading-state">Loading categories…</div>}
      {!loading && categories.length === 0 && (
        <div className="empty-state">
          <p>You don't have any categories yet.</p>
          <button className="btn btn-primary" onClick={() => setCategoryModal({ mode: "new" })}>+ Add your first category</button>
        </div>
      )}

      {categories.map((cat) => (
        <div className="category-block" key={cat.id}>
          <div className="category-block-header" onClick={() => toggleExpand(cat.id)}>
            <div className="left">
              {cat.image ? (
                <img src={mediaUrl(cat.image)} alt={cat.name} className="category-thumb" />
              ) : (
                <div className="category-thumb" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>🌿</div>
              )}
              <div>
                <h3>{cat.name}</h3>
                <div className="meta">
                  {cat.subcategories.length} sub-categories · {cat.product_count} products
                  {!cat.is_active && <span className="badge badge-inactive" style={{ marginLeft: 8 }}>Hidden</span>}
                </div>
              </div>
            </div>
            <div className="table-actions" onClick={(e) => e.stopPropagation()}>
              <button className="btn btn-outline btn-sm" onClick={() => setCategoryModal({ mode: "edit", category: cat })}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget({ type: "category", id: cat.id, name: cat.name })}>Delete</button>
              <span style={{ fontSize: 20, marginLeft: 8, color: "var(--muted)" }}>{expanded[cat.id] ? "▲" : "▼"}</span>
            </div>
          </div>
          {expanded[cat.id] && (
            <div className="subcategory-list">
              {cat.subcategories.length === 0 && (
                <p style={{ color: "var(--muted)", fontSize: 14 }}>No sub-categories yet.</p>
              )}
              {cat.subcategories.map((sub) => (
                <div className="subcategory-row" key={sub.id}>
                  <div>
                    {sub.name}{" "}
                    <span style={{ color: "var(--muted)", fontSize: 13 }}>({sub.product_count} products)</span>
                    {!sub.is_active && <span className="badge badge-inactive" style={{ marginLeft: 8 }}>Hidden</span>}
                  </div>
                  <div className="table-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => setSubModal({ categoryId: cat.id, subcategory: sub })}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget({ type: "subcategory", id: sub.id, name: sub.name })}>Delete</button>
                  </div>
                </div>
              ))}
              <button className="btn btn-outline btn-sm" style={{ marginTop: 12 }} onClick={() => setSubModal({ categoryId: cat.id })}>
                + Add Sub-category
              </button>
            </div>
          )}
        </div>
      ))}

      {categoryModal && (
        <CategoryModal
          category={categoryModal.mode === "edit" ? categoryModal.category : null}
          onClose={() => setCategoryModal(null)}
          onSaved={() => { setCategoryModal(null); load(); }}
        />
      )}

      {subModal && (
        <SubcategoryModal
          categoryId={subModal.categoryId}
          subcategory={subModal.subcategory}
          onClose={() => setSubModal(null)}
          onSaved={() => { setSubModal(null); load(); }}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Delete "${deleteTarget?.name}"?`}
        message={
          deleteTarget?.type === "category"
            ? "This cannot be undone. If this category still has products in it, you'll be asked to move or delete them first."
            : "This cannot be undone. Products in this sub-category will keep their category but lose this sub-category."
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
