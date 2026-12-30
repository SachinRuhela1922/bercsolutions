"use client";

import { useCallback, useEffect, useState } from "react";
import { request } from "./request";

const empty = { name: "", icon: "📦", homeTitle: "", order: 0 };

export default function CategoryManager() {
  const [categories, setCategories] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setCategories(await request("/api/categories"));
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
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function submit(event) {
    event.preventDefault();
    run(() =>
      form.id
        ? request(`/api/categories/${form.id}`, "PUT", form)
        : request("/api/categories", "POST", { ...form, order: form.order || (categories?.length || 0) + 1 })
    );
  }

  const remove = (c) =>
    window.confirm(`"${c.name}" category delete karni hai?`) && run(() => request(`/api/categories/${c.id}`, "DELETE"));

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  return (
    <>
      <h1>Categories</h1>
      <form className="adm-card adm-form" onSubmit={submit}>
        <label>Name *<input {...bind("name")} required /></label>
        <label>Icon (emoji)<input {...bind("icon")} /></label>
        <label>Home page heading<input {...bind("homeTitle")} /></label>
        <label>Order<input type="number" min="0" {...bind("order")} /></label>
        <div className="adm-actions wide">
          <button className="adm-btn primary">{form.id ? "Update category" : "+ Add category"}</button>
          {form.id && <button type="button" className="adm-btn" onClick={() => setForm(empty)}>Cancel</button>}
        </div>
      </form>
      {error && <p className="adm-error">{error}</p>}

      <div className="adm-card adm-scroll">
        {!categories ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead><tr><th>Order</th><th>Icon</th><th>Name</th><th>Home heading</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.order}</td>
                  <td>{c.icon}</td>
                  <td>{c.name}</td>
                  <td>{c.homeTitle}</td>
                  <td className="adm-actions">
                    <button className="adm-btn" onClick={() => setForm({ ...empty, ...c })}>Edit</button>
                    <button className="adm-btn danger" onClick={() => remove(c)}>Delete</button>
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
