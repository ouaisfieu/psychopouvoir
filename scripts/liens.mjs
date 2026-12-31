// Vérifie que les adresses de src/_data/sources.json répondent encore.
// Usage : node scripts/liens.mjs [fichier-de-sortie.json]
import { readFile, writeFile } from "node:fs/promises";

const sources = JSON.parse(await readFile("src/_data/sources.json", "utf8"));
const file = Object.entries(sources).map(([cle, s]) => ({ cle, ...s }));
const resultats = [];
const ATTENTE = 25_000;
const entetes = {
  "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8",
  "accept-language": "fr,en;q=0.8",
};

async function essai(url) {
  const r = await fetch(url, { headers: entetes, redirect: "follow", signal: AbortSignal.timeout(ATTENTE) });
  const html = (r.headers.get("content-type") ?? "").includes("html");
  const texte = html ? (await r.text()).slice(0, 400_000) : (await r.body?.cancel(), "");
  const titre = texte.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/\s+/g, " ").trim().slice(0, 120) ?? "";
  return { statut: r.status, final: r.url, titre };
}

// ok : répond. bloqué : le site refuse les robots, le lien n'est pas mort pour autant. mort : page absente ou site injoignable.
function etat({ statut, titre }) {
  if (statut === 404 || statut === 410) return "mort";
  if (statut >= 200 && statut < 300) return /\b404\b|not found|page introuvable|just a moment/i.test(titre) ? "douteux" : "ok";
  if ([401, 403, 405, 406, 418, 429, 451, 503, 999].includes(statut)) return "bloqué";
  return "douteux";
}

async function controler(s) {
  let r;
  for (let n = 0; n < 2; n++) {
    try {
      r = await essai(s.url);
      r.etat = etat(r);
    } catch (e) {
      r = { statut: 0, erreur: e.cause?.code ?? e.name, etat: "douteux" };
    }
    if (r.etat === "ok" || r.etat === "mort") break;
    await new Promise((f) => setTimeout(f, 2000));
  }
  if (r.erreur === "ENOTFOUND") r.etat = "mort";
  // Certains sites répondent 404 aux robots pour toutes leurs pages : si l'accueil fait de même, on ne peut pas conclure.
  if (r.statut === 404) {
    const accueil = await essai(new URL("/", s.url).href).catch(() => null);
    if (accueil?.statut === 404) r.etat = "bloqué";
  }
  resultats.push({ cle: s.cle, url: s.url, ...r });
}

await Promise.all(Array.from({ length: 16 }, async () => { while (file.length) await controler(file.shift()); }));

const compte = {};
for (const r of resultats) compte[r.etat] = (compte[r.etat] ?? 0) + 1;
for (const r of resultats.filter((r) => r.etat !== "ok").sort((a, b) => a.etat.localeCompare(b.etat) || a.cle.localeCompare(b.cle)))
  console.log([r.etat, r.statut || r.erreur, r.cle, r.url, r.titre ?? ""].join(" | "));
// Les liens que ce contrôle ne peut pas juger sont répartis en quatre lots : la veille en relit un par mois.
const lot = (cle) => [...cle].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0) % 4;
const aRelire = resultats.filter((r) => ["bloqué", "douteux"].includes(r.etat) && lot(r.cle) === new Date().getUTCMonth() % 4);
console.log(`\nÀ relire ce mois-ci (${aRelire.length}) :`);
for (const r of aRelire) console.log(["relire", r.cle, r.url].join(" | "));
console.log(`${resultats.length} liens :`, compte);
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(resultats, null, 1));
if (compte.mort) process.exitCode = 1;
