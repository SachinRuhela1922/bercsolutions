import { route, json, body } from "../../../../lib/api";
import { store, StoreError } from "../../../../lib/store";

const STATUSES = ["new", "in-progress", "done"];
const notFound = () => json({ error: "Query nahi mili" }, 404);

export const PATCH = route(
  async (request, { params }) => {
    const data = await body(request);
    const patch = {};
    if (STATUSES.includes(data.status)) patch.status = data.status;
    if (typeof data.note === "string") patch.note = data.note.slice(0, 2000);
    if (!Object.keys(patch).length) throw new StoreError("Kuch update karne ko nahi hai");
    const updated = await store.update("queries", (await params).id, patch);
    return updated ? json(updated) : notFound();
  },
  { admin: true }
);

export const DELETE = route(
  async (_request, { params }) =>
    (await store.remove("queries", (await params).id)) ? json({ ok: true }) : notFound(),
  { admin: true }
);
