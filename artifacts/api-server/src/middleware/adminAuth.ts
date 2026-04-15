import type { Request, Response, NextFunction } from "express";

const DEV_FALLBACK = "ertikaz-admin-dev-only";
const isProd = process.env.NODE_ENV === "production";

if (isProd && !process.env.ADMIN_TOKEN) {
  throw new Error("FATAL: ADMIN_TOKEN environment variable must be set in production.");
}

export const ADMIN_TOKEN: string = process.env.ADMIN_TOKEN ?? DEV_FALLBACK;

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const xAdminToken = req.headers["x-admin-token"];
  const authHeader = req.headers["authorization"];
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (xAdminToken === ADMIN_TOKEN || bearerToken === ADMIN_TOKEN) {
    next();
    return;
  }

  res.status(401).json({ error: "غير مصرح. يلزم تسجيل الدخول كمسؤول." });
}
