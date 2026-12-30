import { createHmac, createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "berc_admin";
export const MAX_AGE = 60 * 60 * 12; // 12 hours

// Changing the password also logs out every existing session.
const secret = () => `${process.env.SESSION_SECRET || ""}:${process.env.ADMIN_PASSWORD}`;
const sign = (value) => createHmac("sha256", secret()).update(value).digest("hex");
const same = (a, b) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const checkPassword = (password) =>
  Boolean(process.env.ADMIN_PASSWORD) && same(String(password), process.env.ADMIN_PASSWORD);

export function createToken() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  return `${expires}.${sign(expires)}`;
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value || "").split(".");
  return Boolean(signature) && same(signature, sign(expires)) && Number(expires) > Date.now();
}
