import { randomUUID } from "crypto";
import { route, json, body, rateLimit } from "../../../lib/api";
import { store, getQueries } from "../../../lib/store";
import { cleanQuery } from "../../../lib/validate";

export const GET = route(async () => json(await getQueries()), { admin: true });

// Public: the website forms post here.
export const POST = route(async (request) => {
  rateLimit(request, "query", 5, 60_000);
  const query = cleanQuery(await body(request));
  await store.insert("queries", {
    id: randomUUID(),
    ...query,
    status: "new",
    note: "",
    createdAt: new Date().toISOString(),
  });
  return json({ ok: true }, 201);
});
