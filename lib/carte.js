// Carte des liens : tout est tiré des pages, au moment de la construction.
// Un lien existe entre deux pages dès que l'une renvoie à l'autre, dans son texte ou dans « À lire ensuite ».
import { typo } from "./typographie.js";

const SECTIONS = ["concept", "matieres", "cas", "angles-morts"];
const RAYON = 205;
const ETIQUETTE = 238;
const LONGUEUR = 260;
const COURTE = 70;
const [DEBUT, FIN] = ["\ue000", "\ue001"];

const n1 = (x) => Math.round(x * 10) / 10;
const point = (a, r) => `${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}`;
const nue = (url) => url.replace(/[?#].*$/, "");

/** Les phrases d'un texte Markdown qui portent un lien interne : [{ vers, avant, lien, apres }]. */
export function phrases(texte) {
  const trouvees = [];
  for (const ligne of texte.split("\n")) {
    if (!/\]\(\//.test(ligne)) continue;
    const propre = ligne
      .replace(/\[@[^\]]+\]/g, "")
      .replace(/^\s*(?:[-*>]|\d+\.|#+)\s+/, "")
      .replace(/^\s*\|\s*|\s*\|\s*$/g, "")
      .replace(/\s*\|\s*/g, " · ")
      .replace(/<[^>]+>/g, "");
    // Le texte d'un lien peut contenir un point : on ne coupe jamais à l'intérieur.
    const liens = [];
    const balise = propre.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_, t, u) => `\ue002${liens.push({ t, u }) - 1}\ue003`);
    const suite = balise.split(/(?<=[.!?…](?:\*\*|\s»)?)\s+(?=[*«]*\s?[A-ZÀ-ÖØ-Þ\ue002])/);
    for (let [k, phrase] of suite.entries()) {
      // « Voir X. » n'explique rien sans la phrase qui précède.
      if (k && phrase.replace(/\ue002\d+\ue003/g, "").length < COURTE) phrase = suite[k - 1] + " " + phrase;
      const debut = phrase.length - suite[k].length;
      for (const [, i] of phrase.slice(debut).matchAll(/\ue002(\d+)\ue003/g)) {
        const rendu = phrase
          .replace(/\ue002(\d+)\ue003/g, (_, j) => (j === i ? DEBUT + liens[j].t + FIN : liens[j].t))
          .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
          .replace(/[*_`]/g, "")
          .replace(/^[\s·]+/, "")
          .trim();
        const [avant, reste] = typo(rendu).split(DEBUT);
        const [lien, apres] = reste.split(FIN);
        trouvees.push({ vers: nue(liens[i].u), ...raccourcir(avant, lien, apres) });
      }
    }
  }
  return trouvees;
}

function raccourcir(avant, lien, apres) {
  const place = Math.max(40, LONGUEUR - lien.length);
  if (avant.length + apres.length > place) {
    const g = Math.max(place / 2, place - apres.length);
    const d = Math.max(place / 2, place - avant.length);
    if (avant.length > g) avant = "… " + avant.slice(-g).replace(/^\S*\s/, "");
    if (apres.length > d) apres = apres.slice(0, d).replace(/\s\S*$/, "") + " …";
  }
  return { avant, lien, apres };
}

export function construireCarte(collections) {
  const noeuds = SECTIONS.flatMap((section) =>
    collections[section].map((p) => ({
      id: p.fileSlug,
      url: p.url,
      section,
      nav: p.data.nav,
      titre: p.data.title,
      chapo: p.data.chapo,
      preuve: p.data.preuve,
      voir: p.data.voir ?? [],
      texte: p.rawInput,
      voisins: new Map(),
    })),
  );
  const parUrl = new Map(noeuds.map((n) => [n.url, n]));
  if (new Set(noeuds.map((n) => n.id)).size !== noeuds.length) throw new Error("Carte : deux pages portent le même nom de fichier.");

  // Liens
  const aretes = new Map();
  const relier = (de, url, phrase) => {
    const vers = parUrl.get(url);
    if (!vers || vers === de) return;
    const [a, b] = noeuds.indexOf(de) < noeuds.indexOf(vers) ? [de, vers] : [vers, de];
    const cle = a.id + " " + b.id;
    if (!aretes.has(cle)) {
      const e = { a, b, raisons: [] };
      aretes.set(cle, e);
      a.voisins.set(b, e);
      b.voisins.set(a, e);
    }
    const r = aretes.get(cle).raisons;
    if (phrase && !r.some((x) => x.de === de)) r.push({ de, ...phrase });
  };
  for (const n of noeuds) {
    for (const p of phrases(n.texte)) relier(n, p.vers, p);
    for (const u of n.voir) relier(n, nue(u));
  }

  // Cercle : une place par page, deux places vides entre les sections
  const pas = (2 * Math.PI) / (noeuds.length + 2 * SECTIONS.length);
  let place = 1.5;
  const sections = SECTIONS.map((cle) => {
    const siens = noeuds.filter((n) => n.section === cle);
    const debut = place;
    for (const n of siens) n.angle = -Math.PI / 2 + pas * place++;
    const [a1, a2] = [debut - 0.5, place - 0.5].map((x) => -Math.PI / 2 + pas * x);
    place += 2;
    // Dans la moitié basse, le nom de la section est tracé à rebours pour rester à l'endroit.
    const bas = Math.sin((a1 + a2) / 2) > 0;
    const r = bas ? 226 : 217;
    const [d, f] = bas ? [a2, a1] : [a1, a2];
    const grand = a2 - a1 > Math.PI ? 1 : 0;
    return {
      cle,
      arc: `M${point(a1, 210)}A210 210 0 ${grand} 1 ${point(a2, 210)}`,
      chemin: `M${point(d, r)}A${r} ${r} 0 ${grand} ${bas ? 0 : 1} ${point(f, r)}`,
    };
  });

  for (const n of noeuds) {
    const deg = (n.angle * 180) / Math.PI;
    n.gauche = Math.cos(n.angle) < 0;
    n.rotation = n1(n.gauche ? deg + 180 : deg);
    n.x = n.gauche ? -ETIQUETTE : ETIQUETTE;
    n.cx = n.gauche ? -RAYON + 6 : RAYON - 6;
    n.nombre = n.voisins.size;
    n.r = n1(1.4 * Math.sqrt(n.nombre) + 0.6);
    n.groupes = SECTIONS.map((section) => ({
      section,
      pages: [...n.voisins]
        .filter(([v]) => v.section === section)
        .sort(([v], [w]) => noeuds.indexOf(v) - noeuds.indexOf(w))
        .map(([v, e]) => ({ id: v.id, nav: v.nav, preuve: v.preuve, raisons: e.raisons })),
    })).filter((g) => g.pages.length);
  }

  // Plus deux pages sont proches sur le cercle, moins leur courbe plonge vers le centre.
  const traits = [...aretes.values()].map(({ a, b }) => {
    const ecart = Math.abs(((b.angle - a.angle + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / Math.PI;
    const r = (RAYON - 6) * (0.82 - 0.72 * Math.sqrt(ecart));
    return {
      ids: `${a.id} ${b.id}`,
      sections: a.section === b.section ? a.section : `${a.section} ${b.section}`,
      d: `M${point(a.angle, RAYON - 6)}C${point(a.angle, r)} ${point(b.angle, r)} ${point(b.angle, RAYON - 6)}`,
    };
  });

  return {
    noeuds,
    sections,
    traits,
    relies: [...noeuds].sort((a, b) => b.nombre - a.nombre).slice(0, 5),
  };
}
