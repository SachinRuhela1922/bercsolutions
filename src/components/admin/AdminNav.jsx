"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/queries", "Queries"],
];

export default function AdminNav() {
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.assign("/admin/login");
  }

  return (
    <aside className="adm-nav">
      <h2>Berc Admin</h2>
      {links.map(([href, label]) => (
        <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>
      ))}
      <a href="/" target="_blank">View website ↗</a>
      <button onClick={logout}>Logout</button>
    </aside>
  );
}
