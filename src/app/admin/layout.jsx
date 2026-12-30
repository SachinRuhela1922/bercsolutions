import "./admin.css";

export const metadata = { title: "Admin - Berc Group", robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }) {
  return <div className="adm">{children}</div>;
}
