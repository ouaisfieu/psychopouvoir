import fs from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { creerMarkdown, Registre, slug } from "./lib/markdown.js";
import { ImagesPartage, passage } from "./lib/partage.js";
import { retroliens } from "./lib/retroliens.js";
import { typo } from "./lib/typographie.js";
import { construireCarte } from "./lib/carte.js";

const lire = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

export default function (cfg) {
  const sources = lire("./src/_data/sources.json");
  const registre = new Registre();
  const md = creerMarkdown(registre, sources);

  cfg.on("eleventy.before", () => registre.vider());
  cfg.setLibrary("md", md);
  cfg.addPlugin(HtmlBasePlugin);

  cfg.addPassthroughCopy({ "src/assets": "assets" });
  cfg.addPassthroughCopy({ "src/_data/sources.json": "donnees/sources.json" });
  cfg.addPassthroughCopy({ "src/_data/glossaire.json": "donnees/glossaire.json" });
  cfg.addPassthroughCopy({ "src/_data/chronologie.json": "donnees/chronologie.json" });
  // Fichier de validation Google Search Console, servi tel quel à la racine.
  cfg.addPassthroughCopy("google904c7912b51bcbda.html");
  for (const [paquet, fichiers] of Object.entries({
    literata: ["latin-wght-normal", "latin-wght-italic", "latin-ext-wght-normal", "latin-ext-wght-italic"],
    "schibsted-grotesk": ["latin-wght-normal", "latin-ext-wght-normal"],
  }))
    for (const f of fichiers)
      cfg.addPassthroughCopy({
        [`node_modules/@fontsource-variable/${paquet}/files/${paquet}-${f}.woff2`]: `assets/polices/${paquet}-${f}.woff2`,
      });

  const partage = new ImagesPartage();
  cfg.on("eleventy.after", ({ directories }) => partage.ecrire(directories.output));
  // Déclare l'image d'aperçu d'une page et renvoie son adresse. Réglages : src/_data/partage.json.
  cfg.addFilter("imagePartage", (url, { reglages, ...donnees }) => {
    const propre = (t) => typo((t ?? "").replace(/\[@[^\]]+\]/g, "").replace(/[*_`]/g, ""));
    const r = reglages[url] ?? {};
    const titre = propre(r.titre ?? donnees.titre);
    return partage.declarer(url, {
      ...donnees,
      titre,
      surligne: passage(titre, r.surligne && propre(r.surligne)),
      chapo: propre(r.accroche ?? donnees.chapo),
      entiere: Boolean(r.accroche),
      periode: propre(donnees.periode),
    });
  });

  cfg.addGlobalData("retroliens", () => retroliens("./src"));
  cfg.addGlobalData("majISO", "2026-12-31");
  cfg.addGlobalData("maj", "31 décembre 2026");

  const parOrdre = (cle, sens = 1) => (a, b) => sens * ((a.data[cle] ?? 0) - (b.data[cle] ?? 0));
  const parties = [
    ["concept", "ordre", 1],
    ["matieres", "ordre", 1],
    ["angles-morts", "ordre", 1],
    ["cas", "annee", 1],
  ];
  const partie = (api, [nom, cle, sens]) =>
    api
      .getFilteredByGlob(`src/${nom}/*.md`)
      .filter((p) => !p.data.estIndex)
      .sort(parOrdre(cle, sens));
  for (const p of parties) cfg.addCollection(p[0], (api) => partie(api, p));
  cfg.addCollection("carte", (api) => construireCarte(Object.fromEntries(parties.map((p) => [p[0], partie(api, p)]))));

  // Texte court en Markdown, avec appels de source rattachés à la page courante.
  cfg.addFilter("mdi", function (texte) {
    return md.renderInline(texte ?? "", { page: this.page ?? this.ctx?.page });
  });
  cfg.addFilter("typo", (t) => typo(t ?? ""));
  cfg.addFilter("slug", slug);
  cfg.addFilter("sansMd", (t) => (t ?? "").replace(/\[@[^\]]+\]/g, "").replace(/[*_`]/g, ""));
  cfg.addFilter("domaine", (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  });
  cfg.addFilter("sommaire", (html) =>
    [...(html ?? "").matchAll(/<h2 id="([^"]+)"[^>]*>(.*?)<\/h2>/gs)].map((m) => ({
      id: m[1],
      texte: m[2].replace(/<sup.*?<\/sup>/gs, "").replace(/<[^>]+>/g, ""),
    })),
  );
  cfg.addFilter("minutes", (html) =>
    Math.max(1, Math.round((html ?? "").replace(/<[^>]+>/g, " ").split(/\s+/).length / 220)),
  );
  cfg.addFilter("trouver", (pages, url) => {
    const p = pages.find((x) => x.url === url);
    if (!p) throw new Error("Page introuvable : " + url);
    return p;
  });
  cfg.addFilter("voisins", (pages, url) => {
    const i = pages.findIndex((p) => p.url === url);
    return i < 0 ? {} : { avant: pages[i - 1], apres: pages[i + 1] };
  });
  cfg.addFilter("distincts", (liste, cle) => [...new Set(liste.map((x) => x.data?.[cle] ?? x[cle]))].filter(Boolean));
  cfg.addFilter("sourcesDe", (page) =>
    registre.liste(page.inputPath).map((cle) => ({ cle, ...sources[cle] })),
  );
  cfg.addFilter("alpha", (objet) =>
    Object.entries(objet)
      .map(([cle, s]) => ({ cle, ...s }))
      .sort((a, b) => a.title.localeCompare(b.title, "fr", { sensitivity: "base", ignorePunctuation: true })),
  );
  cfg.addFilter("groupes", (liste, cle) => {
    const g = new Map();
    for (const x of liste) g.set(x[cle], [...(g.get(x[cle]) ?? []), x]);
    return [...g].map(([nom, elements]) => ({ nom, elements }));
  });

  return {
    dir: { input: "src", output: "_site" },
    pathPrefix: "/psychopouvoir/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
