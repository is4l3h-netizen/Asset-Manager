import { Router } from "express";
import jwt from "jsonwebtoken";
import { requireAdminAuth, JWT_SECRET } from "../middleware/adminAuth";

const router = Router();

const isProd = process.env.NODE_ENV === "production";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? (isProd
  ? (() => { throw new Error("FATAL: ADMIN_USERNAME must be set in production."); })()
  : "admin");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? (isProd
  ? (() => { throw new Error("FATAL: ADMIN_PASSWORD must be set in production."); })()
  : "ertikaz2024");

const COOKIE_NAME = "ertikaz_admin_token";
const TOKEN_MAX_AGE_SECONDS = 4 * 60 * 60;

router.post("/auth/login", (req, res): void => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password || username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "بيانات الدخول غير صحيحة." });
    return;
  }

  const token = jwt.sign(
    { sub: ADMIN_USERNAME, role: "admin" },
    JWT_SECRET,
    { expiresIn: TOKEN_MAX_AGE_SECONDS }
  );

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    maxAge: TOKEN_MAX_AGE_SECONDS * 1000,
    path: "/",
  });

  res.status(200).json({ username: ADMIN_USERNAME, role: "admin" });
});

router.post("/auth/logout", (_req, res): void => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
  });
  res.status(200).json({ message: "تم تسجيل الخروج بنجاح." });
});

router.get("/auth/me", requireAdminAuth, (req, res): void => {
  const adminReq = req as typeof req & { adminUser?: { username: string; role: string } };
  const user = adminReq.adminUser ?? { username: ADMIN_USERNAME, role: "admin" };
  res.status(200).json(user);
});

export default router;
