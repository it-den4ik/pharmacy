import type { Response } from "express";

const cookieSecure = (process.env.FRONTEND_URL ?? "").startsWith("https://");
const maxAge = 7 * 24 * 60 * 60 * 1000;

export function setAuthCookie(res: Response, token: string): void {
  res.cookie("auth_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure,
    path: "/",
    maxAge,
  });
}
