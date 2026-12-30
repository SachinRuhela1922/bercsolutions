"use client";

import { useCallback, useEffect, useState } from "react";
import { request } from "./request";
import ProductForm from "./ProductForm";

export default function ProductManager() {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // {} = new product
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([request("/api/products"), request("/api/categories")]);
      setProducts(p);
      setCategories(c);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const remove = (p) =>
    window.confirm(`"${p.name}" delete karna hai? Ye wapas nahi aayega.`) &&
    run(() => request(`/api/products/${p.id}`, "DELETE"));

  const toggle = (p) => run(() => request(`/api/products/${p.id}`, "PUT", { ...p, active: p.active === false }));

  if (editing) {
    return (
      <ProductForm
        product={editing}
        products={products}
        categories={categories}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  const categoryName = (key) => categories.find((c) => c.id === key)?.name || key;
  const visible = (products || []).filter(
    (p) =>
      (category === "all" || p.category === category) &&
      `${p.name} ${p.subCategory}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="adm-head">
        <h1>Products</h1>
        <button className="adm-btn primary" onClick={() => setEditing({})} disabled={!products}>+ Add product</button>
      </div>
      <div className="adm-filters">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {error && <p className="adm-error">{error}</p>}

      <div className="adm-card adm-scroll">
        {!products ? (
          <p>Loading...</p>
        ) : visible.length === 0 ? (
          <p>Koi product nahi mila.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <td><img src={p.image} alt="" className="adm-thumb" /></td>
                  <td>
                    {p.name}
                    {p.badge && <small>{p.badge}</small>}
                  </td>
                  <td>{categoryName(p.category)}</td>
                  <td>₹{p.price.toLocaleString("en-IN")}</td>
                  <td>
                    <button className={`adm-pill ${p.active === false ? "new" : "done"}`} onClick={() => toggle(p)}>
                      {p.active === false ? "Hidden" : "Visible"}
                    </button>
                  </td>
                  <td className="adm-actions">
                    <button className="adm-btn" onClick={() => setEditing(p)}>Edit</button>
                    <button className="adm-btn danger" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
