import { NextResponse } from "next/server";
import { isAdmin } from "./auth";
import { StoreError } from "./store";

export const json = (data, status = 200) => NextResponse.json(data, { status });

// Wraps a route handler with the admin check and error handling.
export function route(handler, { admin = false } = {}) {
  return async (request, context) => {
    try {
      if (admin && !(await isAdmin())) return json({ error: "Login karein" }, 401);
      return await handler(request, context);
    } catch (err) {
      if (err instanceof StoreError) return json({ error: err.message }, err.status);
      console.error(err);
      return json({ error: "Server error" }, 500);
    }
  };
}

export async function body(request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") throw new StoreError("Invalid request");
  return data;
}

// Basic per-IP limit. It is per server instance, so it slows abuse but is not a hard guarantee.
const hits = new Map();
export function rateLimit(request, name, limit, windowMs) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) throw new StoreError("Bahut zyada requests, thodi der baad try karein", 429);
  recent.push(now);
  hits.set(key, recent);
}
