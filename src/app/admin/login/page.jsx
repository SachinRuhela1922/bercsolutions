"use client";

import { useState } from "react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) return window.location.assign("/admin");
    setError((await res.json().catch(() => ({}))).error || "Login fail ho gaya");
    setLoading(false);
  }

  return (
    <div className="adm-login">
      <form className="adm-card" onSubmit={submit}>
        <h1>Berc Admin</h1>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
        </label>
        {error && <p className="adm-error">{error}</p>}
        <button className="adm-btn primary" disabled={loading}>{loading ? "..." : "Login"}</button>
      </form>
    </div>
  );
}
