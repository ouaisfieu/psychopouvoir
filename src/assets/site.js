// Aucune mesure d'audience, aucune requête externe. Seul le choix du thème est gardé, sur votre appareil.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const plat = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'");

// Menu
const menu = $("#menu");
const bouton = $(".menu-bouton");
bouton?.addEventListener("click", () => {
  bouton.setAttribute("aria-expanded", menu.classList.toggle("ouvert"));
});

// Thème
const racine = document.documentElement;
const theme = $(".theme-bouton");
const sombre = () =>
  racine.dataset.theme ? racine.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
const nommer = () => (theme.textContent = sombre() ? "Thème clair" : "Thème sombre");
theme.hidden = false;
nommer();
theme.addEventListener("click", () => {
  racine.dataset.theme = sombre() ? "light" : "dark";
  try { localStorage.setItem("theme", racine.dataset.theme); } catch { /* stockage refusé */ }
  nommer();
});

// Sommaire : replié sur petit écran, section courante signalée sur grand écran
const sommaire = $(".sommaire details");
if (sommaire) {
  if (matchMedia("(max-width: 61.99rem)").matches) sommaire.open = false;
  const liens = new Map($$("a", sommaire).map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const vus = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      liens.forEach((a) => a.classList.remove("ici"));
      liens.get(e.target.id)?.classList.add("ici");
    }
  }, { rootMargin: "0px 0px -70% 0px" });
  liens.forEach((_, id) => { const h = document.getElementById(id); if (h) vus.observe(h); });
}

// Filtres de listes
for (const f of $$("form[data-filtre]")) {
  const liste = $(f.dataset.filtre);
  const items = $$("[data-item], li[data-categorie]", liste);
  const textes = items.map((i) => plat(i.textContent));
  const sortie = $("output", f);
  f.hidden = false;
  const filtrer = () => {
    const { q = "", ...criteres } = Object.fromEntries(new FormData(f));
    const mots = plat(q).split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((it, i) => {
      const ok = mots.every((m) => textes[i].includes(m)) &&
        Object.entries(criteres).every(([c, v]) => !v || it.dataset[c] === v);
      it.toggleAttribute("data-masque", !ok);
      n += ok;
    });
    for (const g of $$("[data-groupe]", liste)) g.toggleAttribute("data-masque", !$("[data-item]:not([data-masque])", g));
    sortie.textContent = n === items.length ? `${n} entrées` : n ? `${n} sur ${items.length}` : "Aucune entrée. Essayez un mot plus court.";
  };
  f.addEventListener("input", filtrer);
  f.addEventListener("submit", (e) => e.preventDefault());
  // Un lien vers une entrée précise doit rester visible.
  filtrer();
}

// Grille d'analyse
const grille = $("#grille");
if (grille) {
  const bilan = $("#bilan");
  const actions = $("#grille-actions");
  const ligne = (balise, texte, parent) => { const e = document.createElement(balise); e.textContent = texte; parent.append(e); return e; };
  const maj = () => {
    const alertes = [], partiels = [], flous = [];
    let repondu = 0, preuve = null;
    for (const fs of $$("fieldset[data-inverse]", grille)) {
      const v = $("input:checked", fs)?.value;
      if (!v) continue;
      repondu++;
      const q = $("legend", fs).textContent;
      if (fs.dataset.inverse === "1") { preuve = v; continue; }
      if (v === "Oui") alertes.push(q);
      else if (v === "En partie") partiels.push(q);
      else if (v === "Je ne sais pas") flous.push(q);
    }
    const cases = $$(".coches input", grille);
    const oublis = cases.filter((c) => !c.checked).map((c) => c.value);
    actions.hidden = !repondu;
    bilan.replaceChildren();
    if (!repondu) return void ligne("p", "Répondez aux questions pour obtenir un bilan.", bilan);
    const nom = grille.elements.objet.value.trim() || "Cet objet";
    ligne("p", `${nom} : ${repondu} réponse${repondu > 1 ? "s" : ""} sur 6, ${alertes.length} signe${alertes.length > 1 ? "s" : ""} net${alertes.length > 1 ? "s" : ""} de captation, ${partiels.length} partiel${partiels.length > 1 ? "s" : ""}.`, bilan);
    if (preuve && preuve !== "Oui") ligne("p", "La preuve de l’effet n’est pas solide. Parlez de conception ou d’intention, pas d’effet.", bilan);
    if (preuve === "Oui") ligne("p", "Vous tenez la preuve de l’effet pour solide. Citez l’étude, sa taille et ses limites.", bilan);
    for (const [t, l] of [["Signes nets", alertes], ["À nuancer", partiels], ["À vérifier avant de conclure", flous], ["Pas encore fait dans votre raisonnement", oublis]]) {
      if (!l.length) continue;
      ligne("p", t + "\u00a0:", bilan);
      const ul = ligne("ul", "", bilan);
      l.forEach((x) => ligne("li", x, ul));
    }
    ligne("p", "Ce bilan range vos réponses. Il ne mesure rien et ne vaut pas verdict.", bilan);
  };
  grille.addEventListener("input", maj);
  grille.addEventListener("reset", () => setTimeout(maj));
  grille.addEventListener("submit", (e) => e.preventDefault());
  $("[data-action=copier]", grille).addEventListener("click", async (e) => {
    const texte = [...bilan.children].flatMap((n) => n.tagName === "UL" ? [...n.children].map((li) => "- " + li.textContent) : [n.textContent]).join("\n");
    try { await navigator.clipboard.writeText(texte); e.target.textContent = "Bilan copié"; }
    catch { e.target.textContent = "Copie refusée, sélectionnez le texte"; }
    setTimeout(() => (e.target.textContent = "Copier le bilan"), 2500);
  });
}

// Recherche plein texte (Pagefind), chargée seulement sur la page de recherche
const rech = $("#recherche");
if (rech) {
  const etat = $("#etat"), ol = $("#resultats"), plus = $("#plus"), champ = $("#q");
  let moteur, trouves = [], montres = 0;
  const suite = async () => {
    const lot = await Promise.all(trouves.slice(montres, montres + 10).map((r) => r.data()));
    montres += lot.length;
    for (const d of lot) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = d.url; a.textContent = d.meta.title;
      const p = document.createElement("p");
      p.innerHTML = d.excerpt; // extrait produit par notre propre index, déjà échappé
      li.append(a, p); ol.append(li);
    }
    plus.hidden = montres >= trouves.length;
  };
  const chercher = async () => {
    const q = champ.value.trim();
    history.replaceState(null, "", q ? "?q=" + encodeURIComponent(q) : location.pathname);
    ol.replaceChildren(); plus.hidden = true; montres = 0;
    if (!q) return void (etat.textContent = "");
    try {
      moteur ??= await import(racine.dataset.base + "pagefind/pagefind.js");
      trouves = (await moteur.search(q)).results;
    } catch { return void (etat.textContent = "L’index de recherche n’a pas pu être chargé. Rechargez la page."); }
    etat.textContent = trouves.length ? `${trouves.length} page${trouves.length > 1 ? "s" : ""} pour « ${q} »` : `Aucune page pour « ${q} ». Essayez un seul mot, ou le glossaire.`;
    await suite();
  };
  rech.addEventListener("submit", (e) => { e.preventDefault(); chercher(); });
  plus.addEventListener("click", suite);
  champ.value = new URLSearchParams(location.search).get("q") ?? "";
  if (champ.value) chercher();
}
