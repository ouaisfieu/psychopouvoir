// Vérifie le site construit : liens internes, ancres, titres, identifiants, sources, restes de balisage.
import fs from "node:fs";
import path from "node:path";

const RACINE = "_site";
const PREFIXE = "/psychopouvoir/";
const erreurs = [];
const pages = new Map();

const parcourir = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? (e.name === "pagefind" ? [] : parcourir(p)) : [p];
  });

const fichiers = parcourir(RACINE);
for (const f of fichiers.filter((f) => f.endsWith(".html") && !/google[0-9a-f]+\.html$/.test(f))) {
  const html = fs.readFileSync(f, "utf8");
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  pages.set(f, { html, ids: new Set(ids) });
  const doublons = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (doublons.length) erreurs.push(`${f} : identifiants en double ${[...new Set(doublons)]}`);
  if ((html.match(/<h1[ >]/g) ?? []).length !== 1) erreurs.push(`${f} : il faut un seul h1`);
  const texte = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  for (const [nom, re] of Object.entries({
    "appel non résolu": /\[@[\w-]+/,
    "gabarit non résolu": /\{\{|\{%/,
    "bloc non fermé": /(^|\s):::/,
    "gras non rendu": /\*\*[^\s*]/,
    "italique non rendu": /(^|\s)\*[A-Za-zÀ-ÿ][^*\n]{0,60}\*(?=[\s.,;)])/,
    "valeur vide": /\bundefined\b|\[object Object\]|\bNaN\b/,
  })) {
    const m = re.exec(texte);
    if (m) erreurs.push(`${f} : ${nom}, « ${texte.slice(Math.max(0, m.index - 30), m.index + 50).replace(/\s+/g, " ")} »`);
  }
}

let liens = 0;
for (const [f, { html }] of pages) {
  const url = PREFIXE + path.relative(RACINE, f).split(path.sep).join("/").replace(/index\.html$/, "");
  for (const [, brut] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(brut)) {
      continue;
    }
    liens++;
    const u = new URL(brut.replace(/&amp;/g, "&"), "https://x" + url);
    if (!u.pathname.startsWith(PREFIXE)) {
      erreurs.push(`${f} : lien hors préfixe ${brut}`);
      continue;
    }
    let cible = path.join(RACINE, decodeURIComponent(u.pathname.slice(PREFIXE.length)));
    if (cible.endsWith("/") || cible === RACINE) cible = path.join(cible, "index.html");
    if (!fs.existsSync(cible)) erreurs.push(`${f} : cible absente ${brut}`);
    else if (u.hash && pages.has(cible) && !pages.get(cible).ids.has(decodeURIComponent(u.hash.slice(1))))
      erreurs.push(`${f} : ancre absente ${brut}`);
  }
}

console.log(`${pages.size} pages, ${liens} liens internes vérifiés, ${erreurs.length} erreur(s).`);
for (const e of erreurs) console.error("- " + e);
process.exit(erreurs.length ? 1 : 0);
