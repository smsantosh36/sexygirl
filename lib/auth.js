import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "admin_token";

function token() {
  return crypto
    .createHash("sha256")
    .update(`${process.env.ADMIN_PASSWORD}:${process.env.AUTH_SECRET}`)
    .digest("hex");
}

export function checkPassword(pw) {
  return !!process.env.ADMIN_PASSWORD && pw === process.env.ADMIN_PASSWORD;
}

export function setAuthCookie() {
  cookies().set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookie() {
  cookies().delete(COOKIE);
}

export function isAdmin() {
  return cookies().get(COOKIE)?.value === token();
}
