import MarkdownIt from "markdown-it";
import conteneur from "markdown-it-container";
import { typo } from "./typographie.js";

export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const BLOCS = {
  essentiel: "L’essentiel",
  nuance: "Nuance",
  note: "Note",
  aide: "Besoin d’aide",
  belgique: "En Belgique",
};

/** Appels de source : [@cle] ou [@cle1; @cle2]. */
function citations(md, registre, sources) {
  md.inline.ruler.before("link", "citation", (state, silent) => {
    const m = /^\[@([^\]]+)\]/.exec(state.src.slice(state.pos));
    if (!m) return false;
    if (!silent) {
      const cles = m[1].split(";").map((c) => c.trim().replace(/^@/, ""));
      state.push("citation", "", 0).meta = { cles };
    }
    state.pos += m[0].length;
    return true;
  });
  md.renderer.rules.citation = (tokens, i, _o, env) => {
    const page = env?.page?.inputPath;
    if (!page) throw new Error("Citation hors page : " + tokens[i].meta.cles);
    const liens = tokens[i].meta.cles.map((cle) => {
      const s = sources[cle];
      if (!s) throw new Error(`Source inconnue « ${cle} » dans ${page}`);
      const { n, premier } = registre.citer(page, cle);
      const id = premier ? ` id="appel-${n}"` : "";
      return `<a href="#source-${n}"${id} title="${md.utils.escapeHtml(s.title)}"><span class="vh">Source </span>${n}</a>`;
    });
    return `<sup class="cite" data-pagefind-ignore>${liens.join('<span aria-hidden="true">,</span> ')}</sup>`;
  };
}

export class Registre {
  constructor() {
    this.pages = new Map();
  }
  vider() {
    this.pages.clear();
  }
  citer(page, cle) {
    if (!this.pages.has(page)) this.pages.set(page, new Map());
    const m = this.pages.get(page);
    const premier = !m.has(cle);
    if (premier) m.set(cle, m.size + 1);
    return { n: m.get(cle), premier };
  }
  liste(page) {
    return [...(this.pages.get(page) ?? new Map()).keys()];
  }
}

export function creerMarkdown(registre, sources) {
  const md = new MarkdownIt({ html: true, linkify: false, typographer: false });

  for (const [nom, titre] of Object.entries(BLOCS)) {
    md.use(conteneur, nom, {
      render: (t, i) =>
        t[i].nesting === 1
          ? `<aside class="bloc bloc-${nom}" aria-label="${titre}"><p class="bloc-titre">${titre}</p>\n`
          : "</aside>\n",
    });
  }
  citations(md, registre, sources);

  // Les figures incluses en HTML peuvent aussi porter des appels de source.
  md.renderer.rules.html_block = (tokens, i, _o, env) =>
    tokens[i].content.replace(/\[@[^\]]+\]/g, (m) => md.renderInline(m, env));

  // Identifiants de titres. Forme explicite : « ## Titre [#ancre] ».
  md.core.ruler.push("ancres", (state) => {
    const vus = new Set();
    state.tokens.forEach((t, i) => {
      if (t.type !== "heading_open") return;
      const inline = state.tokens[i + 1];
      const dernier = inline.children.at(-1);
      const m = dernier?.type === "text" && / \[#([\w-]+)\]$/.exec(dernier.content);
      if (m) dernier.content = dernier.content.slice(0, m.index);
      const texte = inline.children.map((c) => (c.type === "citation" ? "" : c.content)).join("");
      const base = m ? m[1] : slug(texte) || "section";
      let id = base;
      for (let n = 2; vus.has(id); n++) id = `${base}-${n}`;
      vus.add(id);
      t.attrSet("id", id);
    });
  });

  // Typographie : uniquement sur le texte, jamais sur le code ni les URL.
  md.core.ruler.push("typo", (state) => {
    for (const t of state.tokens) {
      for (const c of t.children ?? []) if (c.type === "text") c.content = typo(c.content);
    }
  });

  // Tableaux défilables au clavier sur petit écran.
  md.renderer.rules.table_open = (tokens, i) => {
    const n = tokens.slice(0, i + 1).filter((t) => t.type === "table_open").length;
    return `<div class="tableau" tabindex="0" role="region" aria-label="Tableau ${n}, défilement horizontal possible"><table>\n`;
  };
  md.renderer.rules.table_close = () => "</table></div>\n";
  return md;
}
