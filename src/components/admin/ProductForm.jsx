"use client";

import { useState } from "react";
import { request } from "./request";

const BADGES = ["", "Best Seller", "Popular", "New", "Premium", "Industrial"];
const LISTS = ["specs", "features", "keywords", "images"];

const empty = {
  name: "", category: "", subCategory: "", price: "", oldPrice: "", rating: 4.5, reviews: 0, badge: "",
  image: "", images: [], homeImage: "", description: "", longDescription: "", capacity: "", warranty: "",
  efficiency: "", specs: [], fullSpecs: [], features: [], keywords: [], active: true,
};

// Lists are edited as one item per line, specifications as "Label: Value".
const toForm = (product) => {
  const form = { ...empty, ...product };
  LISTS.forEach((key) => (form[key] = form[key].join("\n")));
  form.fullSpecs = form.fullSpecs.map((s) => `${s.label}: ${s.value}`).join("\n");
  return form;
};

const lines = (value) => value.split("\n").map((v) => v.trim()).filter(Boolean);

const toProduct = (form) => {
  const product = { ...form };
  LISTS.forEach((key) => (product[key] = lines(form[key])));
  product.fullSpecs = lines(form.fullSpecs).map((line) => {
    const at = line.indexOf(":");
    if (at < 1 || !line.slice(at + 1).trim()) throw new Error(`Specification "Label: Value" format me likhein: ${line}`);
    return { label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
  });
  return product;
};

export default function ProductForm({ product, products, categories, onClose, onSaved }) {
  const [form, setForm] = useState(() => toForm(product));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = toProduct(form);
      if (product.id) await request(`/api/products/${product.id}`, "PUT", data);
      else await request("/api/products", "POST", data);
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const field = (key, label, props = {}) => (
    <label>
      {label}
      <input {...bind(key)} {...props} />
    </label>
  );
  const area = (key, label, rows = 4) => (
    <label className="wide">
      {label}
      <textarea rows={rows} {...bind(key)} />
    </label>
  );

  const subCategories = [...new Set(products.filter((p) => p.category === form.category).map((p) => p.subCategory))];

  return (
    <>
      <div className="adm-head">
        <h1>{product.id ? "Edit product" : "Add product"}</h1>
        <button className="adm-btn" onClick={onClose}>← Back</button>
      </div>

      <form className="adm-card adm-form" onSubmit={submit}>
        {field("name", "Name *", { required: true, className: "" })}
        <label>
          Category *
          <select {...bind("category")} required>
            <option value="">Select</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {field("subCategory", "Sub category", { list: "adm-subcategories" })}
        <datalist id="adm-subcategories">
          {subCategories.map((s) => <option key={s} value={s} />)}
        </datalist>
        <label>
          Badge
          <select {...bind("badge")}>
            {BADGES.map((b) => <option key={b} value={b}>{b || "None"}</option>)}
          </select>
        </label>
        {field("price", "Price (₹)", { type: "number", min: 0 })}
        {field("oldPrice", "Old price (₹)", { type: "number", min: 0 })}
        {field("rating", "Rating (0-5)", { type: "number", min: 0, max: 5, step: 0.1 })}
        {field("reviews", "Reviews count", { type: "number", min: 0 })}
        {field("capacity", "Capacity")}
        {field("warranty", "Warranty")}
        {field("efficiency", "Efficiency")}

        {field("image", "Main image URL * (Products page)", { required: true })}
        {field("homeImage", "Home page image URL (khali ho to main image)")}
        {area("images", "Gallery image URLs (ek line me ek)", 3)}
        {form.image && <img src={form.image} alt="Preview" className="adm-preview wide" />}

        {area("description", "Short description", 3)}
        {area("longDescription", "Long description", 4)}
        {area("specs", "Card highlights (ek line me ek)")}
        {area("fullSpecs", "Technical specifications (har line: Label: Value)", 7)}
        {area("features", "Features (ek line me ek)", 7)}
        {area("keywords", "Chatbot keywords (ek line me ek)", 3)}

        <label className="adm-check wide">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          Website par dikhayein
        </label>

        {error && <p className="adm-error wide">{error}</p>}
        <div className="adm-actions wide">
          <button className="adm-btn primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
          <button type="button" className="adm-btn" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </>
  );
}
