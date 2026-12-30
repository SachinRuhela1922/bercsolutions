import { route, json, body } from "../../../../lib/api";
import { store, getProducts, StoreError } from "../../../../lib/store";
import { cleanCategory } from "../../../../lib/validate";

const notFound = () => json({ error: "Category nahi mili" }, 404);

export const PUT = route(
  async (request, { params }) => {
    const category = cleanCategory(await body(request));
    const updated = await store.update("categories", (await params).key, category);
    return updated ? json(updated) : notFound();
  },
  { admin: true }
);

export const DELETE = route(
  async (_request, { params }) => {
    const { key } = await params;
    const used = (await getProducts({ includeHidden: true })).filter((p) => p.category === key).length;
    if (used) throw new StoreError(`Is category me ${used} product hain. Pehle unhe hatayein ya move karein.`, 409);
    return (await store.remove("categories", key)) ? json({ ok: true }) : notFound();
  },
  { admin: true }
);
