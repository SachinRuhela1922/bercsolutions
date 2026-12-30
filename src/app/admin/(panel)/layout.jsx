import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import { usingDatabase } from "../../../lib/store";
import AdminNav from "../../../components/admin/AdminNav";

export default async function PanelLayout({ children }) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div className="adm-shell">
      <AdminNav />
      <main className="adm-main">
        {!usingDatabase && (
          <p className="adm-warning">
            Database connected nahi hai. Data abhi local file (data/db.json) me save ho raha hai.
            Live website ke liye MONGODB_URI set karein.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
