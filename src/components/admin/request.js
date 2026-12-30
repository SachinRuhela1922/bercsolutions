// fetch wrapper for the admin screens
export async function request(url, method = "GET", data) {
  const res = await fetch(url, {
    method,
    cache: "no-store",
    headers: data ? { "Content-Type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  if (res.status === 401) {
    window.location.assign("/admin/login");
    throw new Error("Login karein");
  }
  const result = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(result.error || "Kuch galat ho gaya");
  return result;
}
