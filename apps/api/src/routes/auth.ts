import { Router } from "express";
import { z } from "zod";
import { hashPassword, signToken, verifyPassword, verifyToken } from "../auth.js";
import { createUser, findUserByEmail, findUserById, toPublicUser } from "../users.js";

const cookieSecure = (process.env.FRONTEND_URL ?? "").startsWith("https://");

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Невалидные данные регистрации" });
  }

  const { name, email, password } = parsed.data;
  const existing = await findUserByEmail(email.toLowerCase());
  if (existing) {
    return res.status(409).json({ message: "Пользователь с таким email уже существует" });
  }

  const user = await createUser(name, email, hashPassword(password));
  const token = signToken(user.id);
  res.cookie("auth_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return res.status(201).json({ user: toPublicUser(user) });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Невалидные данные авторизации" });
  }

  const { email, password } = parsed.data;
  const user = await findUserByEmail(email.toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ message: "Неверный email или пароль" });
  }

  const token = signToken(user.id);
  res.cookie("auth_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return res.json({ user: toPublicUser(user) });
});

authRouter.get("/me", async (req, res) => {
  const token = req.cookies.auth_token as string | undefined;
  if (!token) {
    return res.status(401).json({ message: "Не авторизован" });
  }

  const userId = verifyToken(token);
  if (!userId) {
    return res.status(401).json({ message: "Не авторизован" });
  }

  const user = await findUserById(userId);
  if (!user) {
    return res.status(401).json({ message: "Пользователь не найден" });
  }

  return res.json({ user: toPublicUser(user) });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("auth_token", { path: "/" });
  return res.json({ success: true });
});
