// Carte des liens. Tout est déjà dans la page : aucun chargement, rien n'est enregistré.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const carte = $("#carte");
const cadre = $(".carte-cadre", carte); // Chromium rend focalisable un svg qui écoute le focus : on écoute son parent
const svg = $("svg", cadre);
const choix = $("select[name=page]", carte);
const liens = $$("a[data-id]", svg);
const noeud = new Map(liens.map((a) => [a.dataset.id, a]));
const traits = $$(".traits path", svg).map((el) => ({ el, ids: el.dataset.ids.split(" ") }));
const tout = $("[data-action=tout]", carte);
let choisie = "";

// Surligneur derrière un nom
const fond = document.createElementNS("http://www.w3.org/2000/svg", "rect");
fond.setAttribute("class", "fond-choisi");

const montrer = (id) => {
  carte.classList.toggle("actif", !!id);
  const relies = new Set();
  for (const { el, ids } of traits) {
    const oui = ids.includes(id);
    el.classList.toggle("relie", oui);
    if (oui) { ids.forEach((x) => relies.add(x)); el.parentNode.append(el); } // tracé par-dessus les autres
  }
  for (const [x, a] of noeud) {
    a.classList.toggle("choisi", x === id);
    a.classList.toggle("relie", x !== id && relies.has(x));
  }
  fond.remove();
  const texte = id && $("text", noeud.get(id));
  if (texte && texte.getClientRects().length) {
    const b = texte.getBBox();
    for (const [k, v] of Object.entries({ x: b.x - 3, y: b.y, width: b.width + 6, height: b.height })) fond.setAttribute(k, v);
    texte.before(fond);
  }
};

// Un seul arrêt de tabulation pour tout le cercle
const arret = (a) => liens.forEach((l) => l.setAttribute("tabindex", l === a ? "0" : "-1"));

const choisir = (id, { adresse = true } = {}) => {
  if (!noeud.has(id)) id = "";
  choisie = id;
  choix.value = id;
  $$(".carte-fiche.ouverte", carte).forEach((f) => f.classList.remove("ouverte"));
  carte.classList.toggle("actif-fiche", !!id);
  if (id) {
    const fiche = document.getElementById(id);
    fiche.classList.add("ouverte");
    const boite = $(`input[value="${fiche.dataset.s}"]`, carte);
    if (!boite.checked) boite.checked = true;
    if (!carte.classList.contains("tout")) $(".carte-fiches", carte).scrollTop = 0;
    arret(noeud.get(id));
    $("output", carte).textContent = noeud.get(id).getAttribute("aria-label");
  } else $("output", carte).textContent = "";
  montrer(id);
  if (adresse) history.replaceState(null, "", id ? "#" + id : location.pathname);
};

carte.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = decodeURIComponent(a.getAttribute("href").slice(1));
  if (!noeud.has(id)) return;
  if (carte.classList.contains("tout") && !svg.contains(a)) return; // en liste, le lien descend à la fiche
  e.preventDefault();
  const dansFiche = !svg.contains(a);
  choisir(id === choisie && !dansFiche ? "" : id);
  if (dansFiche) $("h2", document.getElementById(id)).focus({ preventScroll: true });
  if (dansFiche && $(".carte-fiches", carte).getBoundingClientRect().top < 0) $(".carte-fiches", carte).scrollIntoView();
});

// Au survol. « pointermove » et non « pointerover » : une souris immobile ne doit pas gêner le clavier.
let survol = null;
cadre.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const id = e.target.closest("a[data-id]")?.dataset.id ?? "";
  if (id === survol) return;
  survol = id;
  montrer(id || choisie);
});
cadre.addEventListener("pointerleave", () => { if (survol) montrer(choisie); survol = null; });
cadre.addEventListener("focusin", (e) => {
  const a = e.target.closest("a[data-id]");
  if (a?.matches(":focus-visible")) montrer(a.dataset.id);
});
cadre.addEventListener("focusout", () => montrer(choisie));
cadre.addEventListener("keydown", (e) => {
  if (e.key === "Escape") return choisir("");
  const sens = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!sens) return;
  e.preventDefault();
  const visibles = liens.filter((a) => a.getClientRects().length);
  const a = visibles.at((visibles.indexOf(document.activeElement) + sens) % visibles.length);
  arret(a);
  a.focus({ preventScroll: true });
});

choix.addEventListener("change", () => choisir(choix.value));
choix.form.addEventListener("submit", (e) => e.preventDefault());
choix.form.addEventListener("change", (e) => {
  if (e.target.name !== "montrer") return;
  const premier = liens.find((a) => a.getClientRects().length);
  if (premier && !liens.some((a) => a.tabIndex === 0 && a.getClientRects().length)) arret(premier);
  montrer(choisie);
});
tout.addEventListener("click", () => {
  tout.textContent = carte.classList.toggle("tout") ? "Revenir à une page à la fois" : "Lire tous les liens en liste";
});
addEventListener("hashchange", () => choisir(decodeURIComponent(location.hash.slice(1)), { adresse: false }));

arret(liens[0]);
choix.value = "";
if (location.hash) {
  choisir(decodeURIComponent(location.hash.slice(1)), { adresse: false });
  // Le navigateur a pu descendre à la fiche ; on revient à la carte.
  if (choisie) requestAnimationFrame(() => {
    $(".carte-fiches", carte).scrollTop = 0;
    $(".filtres", carte).scrollIntoView();
  });
}
document.fonts?.ready.then(() => montrer(choisie));
