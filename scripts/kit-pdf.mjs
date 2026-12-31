// Imprime la page du kit d'atelier en PDF, avec le Chrome ou le Chromium déjà installé.
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const RACINE = path.resolve("_site");
const PREFIXE = "/psychopouvoir/";
const PDF = path.join(RACINE, "kit", "kit-atelier-psychopouvoir.pdf");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

const chrome = [
  process.env.CHROME_PATH,
  "google-chrome",
  "google-chrome-stable",
  "chromium",
  "chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((c) => c && spawnSync(c, ["--version"]).status === 0);

if (!chrome) {
  console.error("Kit : Chrome ou Chromium introuvable, le PDF n'est pas créé. Indiquez son chemin dans CHROME_PATH.");
  process.exit(process.env.CI ? 1 : 0);
}

const serveur = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  let f = path.join(RACINE, decodeURIComponent(pathname.replace(PREFIXE, "/")));
  if (pathname.endsWith("/")) f = path.join(f, "index.html");
  if (!f.startsWith(RACINE + path.sep) || !fs.existsSync(f)) return void res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] ?? "application/octet-stream" }).end(fs.readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));

const profil = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
fs.rmSync(PDF, { force: true });
try {
  await promisify(execFile)(
    chrome,
    [
      "--headless=new",
      "--no-sandbox", // seule notre propre page est ouverte
      "--disable-gpu",
      `--user-data-dir=${profil}`,
      "--no-pdf-header-footer",
      "--generate-pdf-document-outline",
      "--virtual-time-budget=10000",
      `--print-to-pdf=${PDF}`,
      `http://127.0.0.1:${serveur.address().port}${PREFIXE}kit/imprimer/`,
    ],
    { timeout: 90_000 },
  );
} finally {
  serveur.close();
  fs.rmSync(profil, { recursive: true, force: true, maxRetries: 5 });
}

// Les numéros de page annoncés dans le kit supposent une page par feuille fixe.
const pages = (fs.readFileSync(PDF, "latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
const html = fs.readFileSync(path.join(RACINE, "kit", "imprimer", "index.html"), "utf8");
const fixes = (html.match(/class="feuille/g) ?? []).length;
if (!fixes || pages <= fixes) throw new Error(`Kit : ${pages} pages pour ${fixes} feuilles fixes, l'impression est incomplète.`);
console.log(`Kit : ${pages} pages, ${Math.round(fs.statSync(PDF).size / 1024)} Ko, ${path.relative(".", PDF)}`);
