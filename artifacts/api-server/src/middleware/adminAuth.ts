import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const isProd = process.env.NODE_ENV === "production";

export const JWT_SECRET = process.env.JWT_SECRET ?? (isProd
  ? (() => { throw new Error("FATAL: JWT_SECRET must be set in production."); })()
  : "jwt-dev-secret-not-for-production");

const DEV_FALLBACK_TOKEN = "ertikaz-admin-dev-only";
export const ADMIN_TOKEN: string = process.env.ADMIN_TOKEN ?? DEV_FALLBACK_TOKEN;

const COOKIE_NAME = "ertikaz_admin_token";

export interface AdminRequest extends Request {
  adminUser?: { username: string; role: string };
}

export function requireAdminAuth(req: AdminRequest, res: Response, next: NextFunction): void {
  const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
  const cookieToken = cookies?.[COOKIE_NAME];

  if (cookieToken) {
    try {
      const payload = jwt.verify(cookieToken, JWT_SECRET) as { sub: string; role: string };
      req.adminUser = { username: payload.sub, role: payload.role ?? "admin" };
      next();
      return;
    } catch {
      res.status(401).json({ error: "انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً." });
      return;
    }
  }

  if (!isProd) {
    const xAdminToken = req.headers["x-admin-token"];
    const authHeader = req.headers["authorization"];
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (xAdminToken === ADMIN_TOKEN || bearerToken === ADMIN_TOKEN) {
      req.adminUser = { username: "admin", role: "admin" };
      next();
      return;
    }
  }

  res.status(401).json({ error: "غير مصرح. يلزم تسجيل الدخول كمسؤول." });
}
