import type { Request, Response } from "express";
import { verifyToken } from "./auth.js";

export function getAuthorizedUserId(req: Request, res: Response): string | null {
  const token = req.cookies.auth_token as string | undefined;
  if (!token) {
    res.status(401).json({ message: "Не авторизован" });
    return null;
  }

  const userId = verifyToken(token);
  if (!userId) {
    res.status(401).json({ message: "Не авторизован" });
    return null;
  }

  return userId;
}
