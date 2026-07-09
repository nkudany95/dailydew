import React, { useEffect, useState } from "react";
import { adminApi, mediaUrl } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import ImageInput from "../components/ImageInput.jsx";

export default function Settings() {
  const { showToast } = useToast();
  const [form, setForm] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getSettings().then((data) => {
      setForm(data);
      setLoading(false);
    });
  }, []);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "logo") return;
        if (typeof value === "boolean") {
          fd.append(key, value ? "true" : "false");
        } else if (value !== null && value !== undefined) {
          fd.append(key, value);
        }
      });
      if (logoFile) fd.append("logo", logoFile);
      const updated = await adminApi.updateSettings(fd);
      setForm(updated);
      showToast("Settings saved!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) return <div className="loading-state">Loading settings…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Store Settings</h1>
          <p>These details control what customers see and where "Order via WhatsApp" sends them.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Branding</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Store name</label>
              <input value={form.site_name} onChange={(e) => updateField("site_name", e.target.value)} />
            </div>
            <div className="form-field">
              <label>Tagline</label>
              <input value={form.tagline} onChange={(e) => updateField("tagline", e.target.value)} />
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <ImageInput
              label="Logo (optional)"
              currentImageUrl={form.logo ? mediaUrl(form.logo) : null}
              onChange={setLogoFile}
            />
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>WhatsApp Ordering</h3>
          <div className="form-field">
            <label>WhatsApp number</label>
            <input
              value={form.whatsapp_number}
              onChange={(e) => updateField("whatsapp_number", e.target.value)}
              placeholder="250790137327"
            />
            <p className="field-help">
              Numbers only, with country code — no "+" or spaces. This is where every "Order via WhatsApp" button sends customers.
            </p>
          </div>
          <div className="form-field" style={{ marginTop: 16 }}>
            <label>Message customers see at the top of their order</label>
            <textarea rows={2} value={form.whatsapp_order_intro} onChange={(e) => updateField("whatsapp_order_intro", e.target.value)} />
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Contact Details</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Contact email</label>
              <input type="email" value={form.contact_email} onChange={(e) => updateField("contact_email", e.target.value)} />
            </div>
            <div className="form-field">
              <label>Contact phone</label>
              <input value={form.contact_phone} onChange={(e) => updateField("contact_phone", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Social Media (optional)</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Instagram link</label>
              <input value={form.instagram_url} onChange={(e) => updateField("instagram_url", e.target.value)} placeholder="https://instagram.com/dailydew" />
            </div>
            <div className="form-field">
              <label>Facebook link</label>
              <input value={form.facebook_url} onChange={(e) => updateField("facebook_url", e.target.value)} placeholder="https://facebook.com/dailydew" />
            </div>
            <div className="form-field">
              <label>TikTok link</label>
              <input value={form.tiktok_url} onChange={(e) => updateField("tiktok_url", e.target.value)} placeholder="https://tiktok.com/@dailydew" />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Payment Methods</h3>
          <p style={{ color: "var(--muted)", fontSize: 14, marginTop: -8 }}>
            Turn these on only once you've signed up and have API access for each service. Until then, they'll show as "coming soon" to customers.
          </p>
          <div className="checkbox-field" style={{ marginBottom: 12 }}>
            <input type="checkbox" id="momo" checked={form.momo_enabled} onChange={(e) => updateField("momo_enabled", e.target.checked)} />
            <label htmlFor="momo">MTN Mobile Money is ready to accept payments</label>
          </div>
          <div className="checkbox-field" style={{ marginBottom: 12 }}>
            <input type="checkbox" id="airtel" checked={form.airtel_enabled} onChange={(e) => updateField("airtel_enabled", e.target.checked)} />
            <label htmlFor="airtel">Airtel Money is ready to accept payments</label>
          </div>
          <div className="checkbox-field">
            <input type="checkbox" id="card" checked={form.card_enabled} onChange={(e) => updateField("card_enabled", e.target.checked)} />
            <label htmlFor="card">Visa / Mastercard is ready to accept payments</label>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
