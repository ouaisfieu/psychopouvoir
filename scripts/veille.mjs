// Prépare la veille : contrôle veille/suivi.json et liste ce qu'il faut regarder.
// Usage : node scripts/veille.mjs [AAAA-MM-JJ]
import { existsSync, readdirSync, readFileSync } from "node:fs";

const JOUR = 86_400_000;
const aujourdhui = new Date(process.argv[2] ?? new Date().toISOString().slice(0, 10));
const { sujets } = JSON.parse(readFileSync("veille/suivi.json", "utf8"));
const erreurs = [];
const ecart = (d) => Math.round((new Date(d) - aujourdhui) / JOUR);
const fichiers = readdirSync("src", { recursive: true }).map((f) => `src/${f}`).filter((f) => /\.(md|njk|json)$/.test(f));

for (const s of sujets) {
  for (const champ of ["id", "sujet", "etat", "attendu", "recherche"]) if (!s[champ]) erreurs.push(`${s.id} : champ « ${champ} » vide`);
  for (const d of [s.verifie, s.echeance].filter((d) => d !== null)) if (!/^\d{4}-\d\d-\d\d$/.test(d) || isNaN(new Date(d))) erreurs.push(`${s.id} : date invalide ${d}`);
  for (const p of s.pages) if (![`src${p.slice(0, -1)}.md`, `src${p.slice(0, -1)}.njk`, `src${p}index.md`].some(existsSync)) erreurs.push(`${s.id} : page absente ${p}`);
}

const titre = (t) => console.log(`\n## ${t}`);
titre("Échéances passées ou à moins de 45 jours");
for (const s of sujets.filter((s) => s.echeance && ecart(s.echeance) <= 45).sort((a, b) => a.echeance.localeCompare(b.echeance)))
  console.log(`- ${s.echeance} | ${s.id} | ${s.attendu}`);
titre("Sujets, du plus anciennement vérifié au plus récent");
for (const s of [...sujets].sort((a, b) => (a.verifie ?? "").localeCompare(b.verifie ?? ""))) console.log(`- ${s.verifie ?? "jamais"} | ${s.id} | ${s.etat}`);
titre("Mentions datées à relire (« au 31 décembre 2026 »)");
const datee = /\bau (?:1er|\d{1,2}) (?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) 20\d\d/i;
for (const f of fichiers)
  readFileSync(f, "utf8").split("\n").forEach((l, i) => {
    const m = datee.exec(l);
    if (m && !f.endsWith("sources.json")) console.log(`- ${f}:${i + 1} | …${l.slice(Math.max(0, m.index - 60), m.index + m[0].length).trim()}`);
  });

console.log(`\n${sujets.length} sujets, ${erreurs.length} erreur(s).`);
for (const e of erreurs) console.error("- " + e);
if (erreurs.length) process.exitCode = 1;
