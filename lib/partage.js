// Images d'aperçu pour les réseaux et les messageries, dessinées à la construction.
// Le texte est converti en tracés : le rendu est identique sur toutes les machines.
import fs from "node:fs";
import path from "node:path";
import * as fontkit from "fontkit";
import { Resvg } from "@resvg/resvg-js";

export const LARGEUR = 1200;
export const HAUTEUR = 630;
const MARGE = 72;
const UTILE = LARGEUR - 2 * MARGE;
const C = { fond: "#f5f7f6", encre: "#16211f", gris: "#4f5f5c", trait: "#cfd8d5", marque: "#ffd84a" };
const TEINTES = { etabli: "#1c6a3a", partiel: "#7a5200", allegue: "#7a5200", conteste: "#2b4f9a", refute: "#a3271c" };
const SIGNES = {
  etabli: '<circle cx="6" cy="6" r="5" fill="currentColor"/>',
  partiel: '<circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 1a5 5 0 0 0 0 10z" fill="currentColor"/>',
  allegue: '<circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  conteste: '<path d="M6 1l5 5-5 5-5-5z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  refute: '<path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2"/>',
};

const police = (nom, wght) =>
  fontkit
    .create(fs.readFileSync(`node_modules/@fontsource-variable/${nom}/files/${nom}-latin-wght-normal.woff2`))
    .getVariation({ wght });
let polices;
const charger = () =>
  (polices ??= {
    titre: police("schibsted-grotesk", 800),
    ui: police("schibsted-grotesk", 500),
    fort: police("schibsted-grotesk", 700),
    lecture: police("literata", 400),
  });

// Un caractère absent de la police perd son accent plutôt que de laisser un carré vide.
const lisible = (f, t) =>
  [...t.replace(/\u202f/g, "\u00a0")]
    .map((c) => (f.hasGlyphForCodePoint(c.codePointAt(0)) ? c : c.normalize("NFD")[0]))
    .filter((c) => f.hasGlyphForCodePoint(c.codePointAt(0)))
    .join("");

const mesurer = (f, t, corps, approche = 0) => {
  const l = f.layout(lisible(f, t));
  return (l.advanceWidth * corps) / f.unitsPerEm + approche * corps * l.glyphs.length;
};

function tracer(f, t, x, y, corps, couleur, approche = 0) {
  const e = corps / f.unitsPerEm;
  const { glyphs, positions } = f.layout(lisible(f, t));
  return glyphs
    .map((g, i) => {
      const p = `<path fill="${couleur}" transform="translate(${x.toFixed(2)} ${y}) scale(${e} ${-e})" d="${g.path.toSVG()}"/>`;
      x += positions[i].xAdvance * e + approche * corps;
      return p;
    })
    .join("");
}

const surligner = (x, y, l, corps) =>
  `<rect x="${x - corps * 0.08}" y="${y - corps * 0.4}" width="${l + corps * 0.16}" height="${corps * 0.52}" fill="${C.marque}"/>`;

// Coupe aux espaces ordinaires ; les insécables tiennent.
function couper(texte, max, largeur) {
  const lignes = [];
  for (const mot of texte.split(" ")) {
    const essai = lignes.length ? lignes.at(-1) + " " + mot : mot;
    if (lignes.length && largeur(essai) <= max) lignes[lignes.length - 1] = essai;
    else lignes.push(mot);
  }
  return lignes;
}

// Même nombre de lignes, mais de longueurs voisines.
function equilibrer(texte, max, largeur) {
  const n = couper(texte, max, largeur).length;
  let [bas, haut] = [max / 2, max];
  while (haut - bas > 4) {
    const m = (bas + haut) / 2;
    const l = couper(texte, m, largeur);
    if (l.length <= n && l.every((x) => largeur(x) <= m)) haut = m;
    else bas = m;
  }
  return couper(texte, haut, largeur);
}

// Ce que le surligneur marque : le choix de partage.json, sinon la citation, sinon ce qui précède
// « : », « , » ou « et », sinon tout le titre.
export function passage(titre, choix) {
  if (choix && titre.includes(choix)) return choix;
  return /«.+?»/.exec(titre)?.[0] ?? /^(.+?)(?:\u00a0:|,| et )/.exec(titre)?.[1] ?? titre;
}

// Autant de phrases entières que deux lignes en contiennent.
function accroche(chapo, max, largeur) {
  let garde = [];
  let texte = "";
  for (const phrase of chapo.split(/(?<=[.!?…]) (?=\S)/)) {
    texte += (texte && " ") + phrase;
    const l = couper(texte, max, largeur);
    if (l.length > 2 || l.some((x) => largeur(x) > max)) break;
    garde = l;
  }
  return garde.length ? equilibrer(garde.join(" "), max, largeur) : [];
}

export function dessiner({ titre, surligne, chapo, rubrique, pied, periode, preuve, entiere }) {
  const P = charger();
  let s = `<rect width="${LARGEUR}" height="${HAUTEUR}" fill="${C.fond}"/>`;

  // Bandeau
  const mar = (t) => mesurer(P.titre, t, 40, -0.02);
  s += surligner(MARGE, 96, mar("Psycho"), 40) + tracer(P.titre, "Psychopouvoir", MARGE, 96, 40, C.encre, -0.02);
  if (rubrique) s += tracer(P.ui, rubrique, LARGEUR - MARGE - mesurer(P.ui, rubrique, 32), 95, 32, C.gris);

  // Accroche, posée en bas ; le titre occupe le reste.
  const lec = (t) => mesurer(P.lecture, t, 34);
  const phrases = accroche(chapo ?? "", UTILE, lec);
  if (entiere && phrases.join(" ") !== chapo) throw new Error(`Accroche trop longue dans partage.json : « ${chapo} »`);
  const basTitre = phrases.length ? 500 - phrases.length * 46 - 20 : 500;
  const hautTitre = 140;

  // Titre : le plus grand corps qui tient en trois lignes au plus.
  let corps = 128;
  let lignes;
  const lt = (t) => mesurer(P.titre, t, corps, -0.02);
  for (; ; corps -= 4) {
    lignes = equilibrer(titre, UTILE, lt);
    const tient = lignes.length <= 3 && lignes.length * corps * 1.1 <= basTitre - hautTitre && lignes.every((l) => lt(l) <= UTILE);
    if (tient || corps <= 48) break;
  }
  const inter = corps * 1.1;
  let y = hautTitre + (basTitre - hautTitre - lignes.length * inter) / 2 + corps * 0.88;
  const debut = titre.indexOf(surligne);
  const fin = debut + surligne.length;
  let pos = 0;
  let marques = "";
  let traces = "";
  for (const l of lignes) {
    const [a, b] = [Math.max(debut, pos) - pos, Math.min(fin, pos + l.length) - pos];
    if (b > a) marques += surligner(MARGE + lt(l.slice(0, a)), y, lt(l.slice(a, b)), corps);
    traces += tracer(P.titre, l, MARGE, y, corps, C.encre, -0.02);
    pos += l.length + 1;
    y += inter;
  }
  s += marques + traces;
  phrases.forEach((l, i) => (s += tracer(P.lecture, l, MARGE, 490 - (phrases.length - 1 - i) * 46, 34, C.gris)));

  // Pied
  s += `<path d="M${MARGE} 530H${LARGEUR - MARGE}" stroke="${C.trait}" stroke-width="2"/>`;
  s += tracer(P.ui, preuve ? periode : pied, MARGE, 582, 28, C.gris);
  if (preuve) {
    const ln = mesurer(P.fort, preuve.nom, 28);
    const xn = LARGEUR - MARGE - ln;
    const couleur = TEINTES[preuve.cle];
    const label = "Preuve de l’effet";
    s += tracer(P.fort, preuve.nom, xn, 582, 28, couleur);
    s += `<g color="${couleur}" transform="translate(${xn - 34} 560) scale(2.1)">${SIGNES[preuve.cle]}</g>`;
    s += tracer(P.ui, label, xn - 50 - mesurer(P.ui, label, 28), 582, 28, C.gris);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGEUR}" height="${HAUTEUR}">${s}</svg>`;
}

// Les pages déclarent leur image pendant le rendu ; les fichiers sont écrits à la fin.
export class ImagesPartage {
  attendues = new Map();
  faites = new Map();
  declarer(url, donnees) {
    const nom = `partage/${url.replace(/^\/|\/$/g, "") || "accueil"}.png`;
    this.attendues.set(nom, JSON.stringify(donnees));
    return "/" + nom;
  }
  ecrire(sortie) {
    for (const [nom, cle] of this.attendues) {
      const f = path.join(sortie, nom);
      if (this.faites.get(nom) === cle && fs.existsSync(f)) continue;
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, new Resvg(dessiner(JSON.parse(cle)), { font: { loadSystemFonts: false } }).render().asPng());
      this.faites.set(nom, cle);
    }
  }
}
