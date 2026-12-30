import { route, json, body, rateLimit } from "../../../../lib/api";
import { COOKIE, MAX_AGE, checkPassword, createToken } from "../../../../lib/auth";

export const POST = route(async (request) => {
  if (!process.env.ADMIN_PASSWORD) return json({ error: "ADMIN_PASSWORD set nahi hai" }, 503);
  rateLimit(request, "login", 10, 15 * 60_000);
  const { password } = await body(request);
  if (!checkPassword(password)) return json({ error: "Galat password" }, 401);

  const response = json({ ok: true });
  response.cookies.set(COOKIE, createToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return response;
});
