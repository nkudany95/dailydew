import React, { useRef, useState } from "react";

export default function ImageInput({ label, currentImageUrl, onChange, helpText }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(currentImageUrl || null);

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onChange(file);
  }

  return (
    <div className="form-field">
      {label && <label>{label}</label>}
      <div className="image-input">
        <div className="image-preview" onClick={() => inputRef.current?.click()}>
          {preview ? <img src={preview} alt="Preview" /> : <span className="image-placeholder">📷 Click to upload</span>}
        </div>
        <button type="button" className="btn btn-outline" onClick={() => inputRef.current?.click()}>
          {preview ? "Change photo" : "Upload photo"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFile}
        />
      </div>
      {helpText && <p className="field-help">{helpText}</p>}
    </div>
  );
}
