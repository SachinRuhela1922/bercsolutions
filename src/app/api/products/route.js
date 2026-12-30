import { route, json, body } from "../../../lib/api";
import { isAdmin } from "../../../lib/auth";
import { store, getProducts, getCategories } from "../../../lib/store";
import { cleanProduct } from "../../../lib/validate";

export const GET = route(async () => json(await getProducts({ includeHidden: await isAdmin() })));

export const POST = route(
  async (request) => {
    const product = cleanProduct(await body(request), await getCategories());
    const all = await getProducts({ includeHidden: true });
    const id = all.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    return json(await store.insert("products", { id, ...product }), 201);
  },
  { admin: true }
);
