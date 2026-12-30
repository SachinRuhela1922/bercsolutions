// Order matters: this is the same order the styles were loaded in before.
import "../components/Navbar.css";
import "../components/Footer.css";
import "../components/ProductDetail.css";
import "../App.css";
import "../Routes/ChatBot.css";
import "../Routes/About.css";
import "../Routes/Products.css";
import "../Routes/Infrastructure.css";
import "../Routes/Clientele.css";
import "../Routes/Testimonials.css";
import "../Routes/Business.css";
import "../Routes/Support.css";
import "../Routes/Contact.css";
import "../Routes/ThankYou.css";
import "../index.css";

export const metadata = {
  title: "Berc Group - Power Your Futures",
  icons: { icon: "/logo.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
