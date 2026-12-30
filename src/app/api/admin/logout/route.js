import { json } from "../../../../lib/api";
import { COOKIE } from "../../../../lib/auth";

export async function POST() {
  const response = json({ ok: true });
  response.cookies.delete(COOKIE);
  return response;
}
