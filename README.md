# Psychopouvoir

Atlas critique et sourcé du gouvernement des esprits : le concept, dix-huit matières transversales, vingt-trois études de cas, dix-sept angles morts et des outils (grille d'analyse, glossaire, chronologie, idées reçues, kit d'atelier, suivi du droit, carte des liens, bibliographie).

Site publié : <https://ouaisfieu.github.io/psychopouvoir/>

## Mettre en ligne

Dans **Settings → Pages**, choisir **Source : GitHub Actions**. Chaque envoi sur `main` construit, vérifie et publie le site.

## Travailler en local

```sh
npm ci
npm run dev        # http://localhost:8080/psychopouvoir/ (sans la recherche)
npm run build      # site complet dans _site/, index de recherche compris
npm run kit        # PDF du kit d'atelier seul, après une construction
npm run verifier   # liens internes, ancres, sources, balisage
npm run liens      # liens externes de la bibliographie (accès réseau requis)
npm run veille     # échéances et sujets à revoir
```

Node 20 ou plus récent. Générateur : [Eleventy](https://www.11ty.dev/). Recherche : [Pagefind](https://pagefind.app/).

Sur GitHub, l’action « Contrôler les liens externes » fait le même contrôle à chaque proposition qui modifie les sources, le 14 de chaque mois et à la demande. Elle ne bloque pas la publication.

## Kit d'atelier

La page `/kit/imprimer/` (`src/kit/imprimer.njk`, `src/assets/kit.css`) reprend `idees.json` et `grille.json`. Chaque construction en tire le PDF avec Chrome ou Chromium, donc corriger les données suffit à mettre le kit à jour. Si le navigateur n'est pas trouvé, indiquer son chemin dans `CHROME_PATH`. Dans `idees.json`, `"courte": true` place un énoncé sur la première planche de cartes, celle de la séance courte : il en faut huit.

## Écrire

- Les pages sont en Markdown dans `src/concept`, `src/matieres`, `src/cas` et `src/angles-morts`.
- **Citer** : `[@cle]` ou `[@cle1; @cle2]`. Les clés sont dans `src/_data/sources.json`. Une clé inconnue arrête la construction. Les listes en bas de page et la bibliographie se remplissent seules.
- **Encadrés** : `::: essentiel`, `::: nuance`, `::: note`, `::: aide`, `::: belgique`, fermés par `:::`.
- **Ancre fixe** : `## Titre [#ancre]`.
- `voir:` dans l'en-tête liste les pages à lire ensuite.
- La carte des liens se construit seule, à partir des liens écrits dans les pages et de `voir:` (`lib/carte.js`). Le `nav:` de la page y sert de nom : le garder court.
- Glossaire, chronologie, idées reçues, droit et grille sont dans `src/_data/*.json`.

### Images de partage

Chaque page reçoit à la construction une image d'aperçu de 1200 × 630 pixels (`_site/partage/`), dessinée par `lib/partage.js` à partir de son titre et des premières phrases de son `chapo`. Rien à faire pour une nouvelle page. Pour ajuster, `src/_data/partage.json` accepte par adresse :

- `surligne` : le passage du titre à surligner ;
- `accroche` : une phrase à la place du début du `chapo`, utile quand celui-ci énonce une idée que la suite corrige (deux lignes au plus) ;
- `titre` : un autre titre.

### Ajouter une source

```json
"cle-courte": { "title": "Titre", "url": "https://…", "type": "academique", "origin": ["r"] }
```

`type` : `primaire`, `academique`, `presse`, `reference` ou `secondaire`. `origin` : `d0` à `d3` pour les dossiers de départ, `r` pour la recherche complémentaire.

## Tenir à jour

Chaque mois, une veille assistée par IA revoit les sujets de [`veille/suivi.json`](veille/suivi.json) et propose ses corrections dans une pull request. La méthode est dans [`veille/README.md`](veille/README.md), les passages précédents dans [`veille/journal.md`](veille/journal.md). Fusionner la proposition la publie.

## Licences

Textes et données : [CC BY-SA 4.0](LICENSE). Code (`lib/`, `scripts/`, `eleventy.config.js`, gabarits, `src/assets/`) : [MIT](LICENSE-CODE). Polices Literata et Schibsted Grotesk : SIL OFL 1.1.

Rédaction assistée par IA : voir la page [Méthode](https://ouaisfieu.github.io/psychopouvoir/methode/).
