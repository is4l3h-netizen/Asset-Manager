import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { globalLimiter } from "./middleware/rateLimiter";
import path from "path";
import fs from "fs";
import { renderIndexHtml } from "./lib/socialMeta";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

const isProd = process.env.NODE_ENV === "production";

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:", "http:"],
        connectSrc: ["'self'", "https://api.moyasar.com", "https://generativelanguage.googleapis.com"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: isProd ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
    hsts: isProd
      ? { maxAge: 31536000, includeSubDomains: true }
      : false,
  }),
);

const rawAllowedOrigins = process.env.ALLOWED_ORIGIN || "";
const allowedOrigins = rawAllowedOrigins
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (!isProd) {
        callback(null, true);
        return;
      }
      const normalizedOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS: origin not allowed: ${origin}`));
    },
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", globalLimiter, router);

const staticDirCandidates = [
  path.join(process.cwd(), "artifacts", "ertikaz", "dist", "public"),
  path.resolve(process.cwd(), "..", "..", "artifacts", "ertikaz", "dist", "public"),
];
const staticDir = staticDirCandidates.find((d) => fs.existsSync(d));
if (staticDir) {
  app.use(express.static(staticDir, { index: false }));
  const indexPath = path.join(staticDir, "index.html");

  let cachedHtml: string | null = null;
  let cachedMtimeMs = 0;
  const loadHtml = (): string | null => {
    if (!fs.existsSync(indexPath)) return null;
    const stat = fs.statSync(indexPath);
    if (!cachedHtml || stat.mtimeMs !== cachedMtimeMs) {
      cachedHtml = fs.readFileSync(indexPath, "utf8");
      cachedMtimeMs = stat.mtimeMs;
    }
    return cachedHtml;
  };

  app.get("/{*splat}", async (req, res) => {
    const raw = loadHtml();
    if (!raw) {
      res.status(404).send("Not Found");
      return;
    }
    try {
      const html = await renderIndexHtml(req, raw);
      res.set("Content-Type", "text/html; charset=utf-8");
      res.send(html);
    } catch (err) {
      logger.error({ err, path: req.path }, "Failed to render social meta");
      res.set("Content-Type", "text/html; charset=utf-8");
      res.send(raw);
    }
  });
}

export default app;
