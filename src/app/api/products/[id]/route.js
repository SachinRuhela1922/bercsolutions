import { route, json, body } from "../../../../lib/api";
import { isAdmin } from "../../../../lib/auth";
import { store, getProducts, getCategories } from "../../../../lib/store";
import { cleanProduct } from "../../../../lib/validate";

const notFound = () => json({ error: "Product nahi mila" }, 404);

export const GET = route(async (_request, { params }) => {
  const id = Number((await params).id);
  const product = (await getProducts({ includeHidden: await isAdmin() })).find((p) => p.id === id);
  return product ? json(product) : notFound();
});

export const PUT = route(
  async (request, { params }) => {
    const product = cleanProduct(await body(request), await getCategories());
    const updated = await store.update("products", Number((await params).id), product);
    return updated ? json(updated) : notFound();
  },
  { admin: true }
);

export const DELETE = route(
  async (_request, { params }) =>
    (await store.remove("products", Number((await params).id))) ? json({ ok: true }) : notFound(),
  { admin: true }
);
