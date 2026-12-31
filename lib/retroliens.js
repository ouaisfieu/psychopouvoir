// Pour chaque source, la liste des pages qui la citent.
import fs from "node:fs";
import path from "node:path";

const DONNEES = {
  glossaire: ["/glossaire/", "Glossaire"],
  chronologie: ["/chronologie/", "Chronologie"],
  idees: ["/idees-recues/", "Idées reçues"],
  droit: ["/droit/", "Suivi du droit"],
  chiffres: ["/", "Accueil"],
};

function* fichiers(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* fichiers(p);
    else yield p;
  }
}

export function retroliens(racine) {
  const index = {};
  const ajouter = (texte, url, titre) => {
    for (const bloc of texte.matchAll(/\[@([^\]]+)\]/g))
      for (const c of bloc[1].split(";")) {
        const cle = c.trim().replace(/^@/, "");
        const l = (index[cle] ??= []);
        if (!l.some((x) => x.url === url)) l.push({ url, titre });
      }
  };
  for (const f of fichiers(racine)) {
    const rel = path.relative(racine, f).split(path.sep).join("/");
    if (rel.endsWith(".md")) {
      const t = fs.readFileSync(f, "utf8");
      const nav = /^nav: *"?(.*?)"?$/m.exec(t)?.[1] ?? rel;
      ajouter(t, "/" + rel.replace(/(index)?\.md$/, "").replace(/([^/])$/, "$1/"), nav);
    }
    const d = /^_data\/(\w+)\.json$/.exec(rel)?.[1];
    if (d && DONNEES[d]) ajouter(fs.readFileSync(f, "utf8"), ...DONNEES[d]);
  }
  return index;
}
