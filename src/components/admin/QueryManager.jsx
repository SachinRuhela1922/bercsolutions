"use client";

import { useCallback, useEffect, useState } from "react";
import { request } from "./request";

const STATUSES = ["new", "in-progress", "done"];

export default function QueryManager() {
  const [queries, setQueries] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setQueries(await request("/api/queries"));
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

  const update = (q, patch) => run(() => request(`/api/queries/${q.id}`, "PATCH", patch));
  const remove = (q) =>
    window.confirm(`${q.name} ki query delete karni hai?`) && run(() => request(`/api/queries/${q.id}`, "DELETE"));

  const visible = (queries || []).filter(
    (q) =>
      (status === "all" || q.status === status) &&
      `${q.name} ${q.phone} ${q.email} ${q.subject} ${q.product} ${q.message}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="adm-head">
        <h1>Queries</h1>
        <button className="adm-btn" onClick={load}>Refresh</button>
      </div>
      <div className="adm-filters">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="adm-error">{error}</p>}

      {!queries ? (
        <p>Loading...</p>
      ) : visible.length === 0 ? (
        <p className="adm-card">Koi query nahi mili.</p>
      ) : (
        visible.map((q) => (
          <article key={q.id} className="adm-card adm-query">
            <div className="adm-head">
              <div>
                <strong>{q.name}</strong> <span className={`adm-pill ${q.status}`}>{q.status}</span>
                <small>
                  {new Date(q.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · {q.source} form
                </small>
              </div>
              <div className="adm-actions">
                <select value={q.status} onChange={(e) => update(q, { status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button className="adm-btn danger" onClick={() => remove(q)}>Delete</button>
              </div>
            </div>
            <p>
              {q.phone && <a href={`tel:${q.phone}`}>📞 {q.phone}</a>}{" "}
              {q.email && <a href={`mailto:${q.email}`}>✉️ {q.email}</a>}
            </p>
            {(q.subject || q.product) && <p><b>{[q.subject, q.product].filter(Boolean).join(" · ")}</b></p>}
            <p className="adm-message">{q.message || "(no message)"}</p>
            <input
              placeholder="Internal note (likh ke bahar click karein)"
              defaultValue={q.note}
              onBlur={(e) => e.target.value !== q.note && update(q, { note: e.target.value })}
            />
          </article>
        ))
      )}
    </>
  );
}
