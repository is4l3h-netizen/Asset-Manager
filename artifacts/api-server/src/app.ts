import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import path from "path";
import fs from "fs";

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
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// SPA fallback: serve the Ertikaz frontend static build for all non-API routes.
// Handles two cases:
//   - Production: process.cwd() = workspace root → artifacts/ertikaz/dist/public
//   - Development: process.cwd() = artifacts/api-server/ → ../../artifacts/ertikaz/dist/public
const staticDirCandidates = [
  path.join(process.cwd(), "artifacts", "ertikaz", "dist", "public"),
  path.resolve(process.cwd(), "..", "..", "artifacts", "ertikaz", "dist", "public"),
];
const staticDir = staticDirCandidates.find((d) => fs.existsSync(d));
if (staticDir) {
  app.use(express.static(staticDir));
  const indexPath = path.join(staticDir, "index.html");
  app.get("/{*splat}", (_req, res) => {
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).send("Not Found");
    }
  });
}

export default app;
