import Link from "next/link";
import { getProducts, getCategories, getQueries } from "../../../lib/store";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [products, categories, queries] = await Promise.all([
    getProducts({ includeHidden: true }),
    getCategories(),
    getQueries(),
  ]);
  const stats = [
    ["Total products", products.length, "/admin/products"],
    ["Hidden products", products.filter((p) => p.active === false).length, "/admin/products"],
    ["Categories", categories.length, "/admin/categories"],
    ["Total queries", queries.length, "/admin/queries"],
    ["New queries", queries.filter((q) => q.status === "new").length, "/admin/queries"],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="adm-stats">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="adm-card">
            <strong>{value}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </div>

      <h2>Latest queries</h2>
      <div className="adm-card adm-scroll">
        {queries.length === 0 ? (
          <p>Abhi koi query nahi aayi.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Date</th><th>Name</th><th>Contact</th><th>Message</th><th>Status</th></tr>
            </thead>
            <tbody>
              {queries.slice(0, 5).map((q) => (
                <tr key={q.id}>
                  <td>{new Date(q.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                  <td>{q.name}</td>
                  <td>{q.phone || q.email}</td>
                  <td>{q.message.slice(0, 80)}</td>
                  <td><span className={`adm-pill ${q.status}`}>{q.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
