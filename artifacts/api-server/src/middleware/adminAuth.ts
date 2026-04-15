import type { Request, Response, NextFunction } from "express";

export const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "ertikaz-admin-2024";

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
