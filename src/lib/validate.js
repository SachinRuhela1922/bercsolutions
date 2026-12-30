import { StoreError } from "./store";

const text = (value, max = 200) => String(value ?? "").trim().slice(0, max);

const number = (value, label, max = 1e9) => {
  const n = Number(value || 0);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new StoreError(`${label} sahi number daalein`);
  return n;
};

const list = (value, max = 300) =>
  (Array.isArray(value) ? value : []).map((v) => text(v, max)).filter(Boolean).slice(0, 50);

const url = (value, label) => {
  const u = text(value, 2000);
  if (u && !/^(https?:\/\/|\/)[^\s"]+$/.test(u)) throw new StoreError(`${label}: valid image URL daalein (https://...)`);
  return u;
};

export function cleanProduct(body, categories) {
  const name = text(body.name);
  if (!name) throw new StoreError("Product ka naam zaroori hai");
  if (!categories.some((c) => c.id === body.category)) throw new StoreError("Category select karein");

  const image = url(body.image, "Main image");
  if (!image) throw new StoreError("Main image URL zaroori hai");
  const images = list(body.images, 2000).map((u) => url(u, "Gallery image"));

  return {
    name,
    category: body.category,
    subCategory: text(body.subCategory) || name,
    price: number(body.price, "Price"),
    oldPrice: number(body.oldPrice, "Old price"),
    rating: number(body.rating, "Rating", 5),
    reviews: Math.floor(number(body.reviews, "Reviews")),
    badge: text(body.badge, 30),
    image,
    images: images.length ? images : [image],
    homeImage: url(body.homeImage, "Home page image"),
    description: text(body.description, 2000),
    longDescription: text(body.longDescription, 5000),
    capacity: text(body.capacity),
    warranty: text(body.warranty),
    efficiency: text(body.efficiency),
    specs: list(body.specs),
    fullSpecs: (Array.isArray(body.fullSpecs) ? body.fullSpecs : [])
      .map((s) => ({ label: text(s?.label, 100), value: text(s?.value, 500) }))
      .filter((s) => s.label && s.value)
      .slice(0, 50),
    features: list(body.features),
    keywords: list(body.keywords, 100),
    active: body.active !== false,
  };
}

export function cleanCategory(body) {
  const name = text(body.name, 100);
  if (!name) throw new StoreError("Category ka naam zaroori hai");
  return {
    name,
    icon: text(body.icon, 8) || "📦",
    homeTitle: text(body.homeTitle, 120),
    order: number(body.order, "Order"),
  };
}

export function cleanQuery(body) {
  const query = {
    name: text(body.name, 100),
    email: text(body.email, 150),
    phone: text(body.phone, 30),
    subject: text(body.subject, 200),
    product: text(body.product, 200),
    message: text(body.message, 5000),
    source: ["home", "contact", "support"].includes(body.source) ? body.source : "other",
  };
  if (!query.name || (!query.email && !query.phone)) {
    throw new StoreError("Naam aur phone ya email zaroori hai");
  }
  return query;
}
