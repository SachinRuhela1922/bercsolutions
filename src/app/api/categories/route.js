import { route, json, body } from "../../../lib/api";
import { store, getCategories, StoreError } from "../../../lib/store";
import { cleanCategory } from "../../../lib/validate";

export const GET = route(async () => json(await getCategories()));

export const POST = route(
  async (request) => {
    const category = cleanCategory(await body(request));
    const key = category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `category-${Date.now()}`;
    if ((await getCategories()).some((c) => c.id === key)) throw new StoreError("Ye category pehle se hai", 409);
    return json(await store.insert("categories", { id: key, key, ...category }), 201);
  },
  { admin: true }
);
