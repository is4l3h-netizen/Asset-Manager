import fs from "fs";
import os from "os";
import path from "path";
import { logger } from "./logger";

const FONT_DIR_CANDIDATES = [
  path.resolve(process.cwd(), "artifacts", "api-server", "assets", "fonts"),
  path.resolve(process.cwd(), "..", "..", "artifacts", "api-server", "assets", "fonts"),
  path.resolve(process.cwd(), "..", "api-server", "assets", "fonts"),
  path.resolve(process.cwd(), "assets", "fonts"),
];

function findFontDir(): string | null {
  for (const candidate of FONT_DIR_CANDIDATES) {
    if (fs.existsSync(path.join(candidate, "Tajawal-Regular.ttf"))) {
      return candidate;
    }
  }
  return null;
}

let configured = false;

export function setupFonts(): void {
  if (configured) return;
  configured = true;

  if (process.env.FONTCONFIG_FILE && fs.existsSync(process.env.FONTCONFIG_FILE)) {
    return;
  }

  const fontDir = findFontDir();
  if (!fontDir) {
    logger.warn("Bundled Arabic fonts not found; social card text may render with fallback glyphs.");
    return;
  }

  const cacheDir = path.join(os.tmpdir(), "ertikaz-fontconfig-cache");
  try {
    fs.mkdirSync(cacheDir, { recursive: true });
  } catch {
    // ignore
  }

  const conf = `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <dir>/usr/share/fonts</dir>
  <dir>/usr/local/share/fonts</dir>
  <dir>${fontDir}</dir>
  <cachedir>${cacheDir}</cachedir>
  <config>
    <rescan>
      <int>30</int>
    </rescan>
  </config>
</fontconfig>
`;

  const confPath = path.join(os.tmpdir(), "ertikaz-fonts.conf");
  try {
    fs.writeFileSync(confPath, conf);
    process.env.FONTCONFIG_FILE = confPath;
    logger.info({ fontDir, confPath }, "Configured fontconfig with bundled Arabic fonts");
  } catch (err) {
    logger.warn({ err }, "Failed to write fontconfig file; relying on system fonts");
  }
}
