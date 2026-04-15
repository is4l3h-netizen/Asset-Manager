import { rateLimit, type Options } from "express-rate-limit";
import type { Request } from "express";
import { ADMIN_TOKEN } from "./adminAuth";

export function isAdminRequest(req: Request): boolean {
  const xAdminToken = req.headers["x-admin-token"];
  const authHeader = req.headers["authorization"];
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  return xAdminToken === ADMIN_TOKEN || bearerToken === ADMIN_TOKEN;
}

const baseOptions: Partial<Options> = {
  standardHeaders: true,
  legacyHeaders: false,
  skip: isAdminRequest,
};

export const globalLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 100,
  message: { error: "طلبات كثيرة جداً. يرجى المحاولة بعد دقيقة." },
});

export const contactLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 5,
  message: { error: "لقد تجاوزت الحد المسموح به لإرسال الرسائل. يرجى الانتظار دقيقة." },
});

export const donationLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 10,
  message: { error: "طلبات تبرع كثيرة جداً. يرجى الانتظار دقيقة." },
});

export const aiLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { error: "تجاوزت حد طلبات الذكاء الاصطناعي. يرجى الانتظار ساعة." },
});
