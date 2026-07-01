# Journal de démarche — MTL Vélo

# Phase 1 — Conception de la frontale

## Parcours choisi

**Parcours augmenté par l'IA** (Cursor).

### Justification

L'équipe a choisi le parcours IA pour refléter les pratiques professionnelles
actuelles : générer rapidement une base, puis **relire, corriger et justifier**
chaque décision. Le détail des prompts et de la revue critique se trouve dans
`PROMPTS.md` ; ce fichier conserve les **décisions techniques d'architecture**.

## Équipe et répartition des tâches

| Membre | Courriel | Tâches principales |
|--------|----------|--------------------|
| Sami Hanine | sami.hanine22@gmail.com | T1 — Squelette, navigation, thème, design system |
| Maissane T. | maissane.t69@gmail.com | T2 — Chargement et affichage des données |
| Max Chmt | max.chmt42@gmail.com | T3 — Tri, recherche, filtres, responsive, accessibilité |

Le travail est mené sur trois branches successives (`feature/t1…`, `feature/t2…`,
`feature/t3…`), chacune prolongeant la précédente, puis fusionnées dans `main`.

## Conventions Git

- Préfixe `[IA]` sur les commits contenant du code généré/assisté par l'IA.
- `Signed-off-by` sur chaque commit pour tracer l'auteur responsable.

## Décisions techniques

### Cadriciel : React + Vite + Tailwind v4

- **Intention :** application multi-pages réactive, base réutilisable pour les
  phases 2-3 (cartographie, API).
- **Alternatives :** Vanilla JS + Bootstrap (plus simple mais plus verbeux pour
  l'état des filtres) ; Vue (équivalent, moins maîtrisé par l'équipe).
- **Choix retenu :** React (composants réutilisables, routage SPA) + Tailwind v4
  (thème par tokens `@theme`, cohérence visuelle) + un petit design system maison
  façon shadcn (`cva` + `cn`) plutôt qu'une librairie lourde.

### Accessibilité (WCAG 2.1 AA)

**Palette et contrastes** (vérifiés par calcul du ratio, méthode WebAIM) :

| Usage | Premier plan | Arrière-plan | Ratio | Verdict |
|-------|--------------|--------------|------:|---------|
| Texte courant | `#15211c` | `#f5f7f6` | 15,4:1 | AAA |
| Texte sur carte | `#15211c` | `#ffffff` | 16,6:1 | AAA |
| Texte des boutons primaires | `#ffffff` | `#15653f` | 7,1:1 | AAA |
| Liens / titres verts | `#15653f` | `#ffffff` | 7,1:1 | AAA |
| Texte secondaire (muted) | `#51625b` | `#f5f7f6` | 6,0:1 | AA+ |
| Badge « Actif » | `#15653f` | `#e3f3ea` | 6,2:1 | AA+ |
| Badge « Maintenance » | `#7a4e00` | `#fbecd2` | 6,2:1 | AA+ |
| Badge neutre | `#3f4a45` | `#eceff0` | 8,0:1 | AAA |

Tous les couples ≥ 4,5:1 (seuil AA pour le texte normal).

**Autres mesures :**

- HTML5 sémantique : `header`, `nav`, `main`, `footer`, `section`, `table`/`caption`.
- Lien d'évitement « Aller au contenu principal » + `main` focalisable.
- Navigation clavier : tous les contrôles sont des `button`/`a`/`input` natifs avec
  un anneau `focus-visible` visible ; tri des colonnes via `<button>` + `aria-sort`.
- États dynamiques annoncés : `aria-live` sur les compteurs de résultats et la
  pagination, `aria-expanded`/`aria-controls` sur le menu mobile.

# Phase 2 — Cartographie et API dorsale

## Parcours (T5.1)

L'équipe **conserve le parcours augmenté par l'IA** déclaré à la phase 1.
Justification : la dorsale introduit des risques nouveaux (injection SQL,
validation des entrées, fuite d'erreurs) sur lesquels la relecture critique du
code généré est précisément la compétence que nous voulons travailler. Les
vérifications de sécurité sont tracées entrée par entrée dans `PROMPTS.md`
(rubrique « Revue critique »).

La répartition de la phase 2 est décrite dans la section « Équipe » ci-dessous ;
les décisions techniques sont consignées dans les rubriques « Dorsale » et
« Frontale » qui suivent, au fil des commits.

## Équipe et répartition — phase 2

| Membre | Bloc | Tâches principales |
|--------|------|--------------------|
| Maissane T. | B1 | Socle dorsal (serveur, base SQLite, modèles) et carte du réseau (T1, T4.1) |
| Max Chmt | B2 | API REST `/gti525/v1`, validation, gestion d'erreurs, graphique des passages, tests (T4.2-T4.4, T2.2) |
| Sami Hanine | B3 | Bascule de la frontale sur l'API, modales cartes, sélection d'arrondissement (T2.1, T2.3, T3) |

Comme en phase 1 : trois branches successives (`feature/p2-b1…`, `feature/p2-b2…`,
`feature/p2-b3…`), chacune prolongeant la précédente, fusionnées dans `main`.

## Décisions techniques — Dorsale

### Serveur : Node.js + Express 5, un seul processus sur le port 8080

- **Intention :** répondre à T4.1 (frontale servie sur `http://localhost:8080/`,
  même origine, pas de CORS) et préparer l'API `/gti525/v1`.
- **Alternatives :** deux serveurs (Vite en prod + API séparée avec CORS) —
  rejeté, contraire à l'énoncé ; cadriciel Fastify — écarté, Express est vu en
  cours (7-8) et sera utilisé à l'examen.
- **Choix retenu :** Express sert `dist/` (build Vite) et l'API. En
  développement, Vite proxifie `/gti525` vers le port 8080 pour conserver la
  même origine qu'en production.

### Base de données : SQLite (better-sqlite3), schéma du script fourni

- **Intention :** stocker ~2 M de passages horaires et déléguer le filtrage et
  l'agrégation à la base (T4.2).
- **Alternatives :** MariaDB en conteneur (vu au cours 9) — plus lourd à
  installer et à démontrer pour un besoin mono-poste ; MongoDB — inadapté à
  des agrégations SQL simples sur un schéma stable.
- **Choix retenu :** SQLite, explicitement proposé par l'énoncé, avec le
  pilote `better-sqlite3` (API synchrone simple, requêtes préparées et
  paramètres liés). Table `comptage_velo` identique au script Python fourni,
  plus un index `(id_compteur, date_heure)` : la route « passages » filtre
  toujours sur ce couple. Les CSV sources restent versionnés dans `data/`
  (hors de `public/` : 64 Mo n'ont pas à être servis au navigateur ni copiés
  dans le build) ; la base se régénère avec `bun run db:import`.

## Décisions techniques — Frontale

### Cartographie : Leaflet « brut », enveloppé dans une primitive maison

- **Intention :** afficher le réseau (T1), les cartes modales (T2) et les
  territoires cliquables (T3) avec une seule bibliothèque.
- **Alternatives :** react-leaflet (intégration déclarative, mais une
  dépendance de plus et un cycle de vie masqué) ; OpenLayers / MapBox (plus
  lourds, MapBox exige une clé).
- **Choix retenu :** Leaflet seul (open source, léger, GeoJSON natif) derrière
  `LeafletMap`, une enveloppe React de ~30 lignes : création au montage,
  destruction au démontage, instance exposée au parent qui gère ses couches
  dans ses effets. Cohérent avec la ligne de la phase 1 : primitives maison
  plutôt que librairies d'intégration.

### Réseau : le GeoJSON complet devient la source unique

- **Intention :** éviter deux représentations du réseau (la projection
  compacte de la phase 1 pour les statistiques + le GeoJSON pour la carte).
- **Alternatives :** garder les deux (risque de divergence des chiffres) ;
  précalculer un GeoJSON allégé (complexité d'un script de plus pour ~300 Ko
  gagnés).
- **Choix retenu :** `reseau_segments.json` est supprimé ; carte, panneau
  récapitulatif et chiffres de l'accueil se calculent sur les mêmes features,
  catégorisées une seule fois selon l'annexe 1 (`lib/categories.js`). Les
  noms d'arrondissements des différentes sources sont normalisés
  (`lib/arrondissements.js` : tirets demi-cadratins, article « Le … »).

### Sélection d'arrondissement : un état de page, deux commandes

- **Intention :** synchroniser le clic sur un polygone et le menu déroulant
  (T3.1) sans complexifier l'architecture.
- **Alternatives :** store global (Zustand/contexte) partagé entre les vues —
  surdimensionné, et une sélection qui « suit » l'utilisateur d'une vue à
  l'autre serait surprenante ; état interne à la carte — double source de
  vérité, désynchronisation garantie.
- **Choix retenu :** `ArrondissementMap` est un composant contrôlé
  (`value`/`onChange`), branché sur le même état de page que
  `ArrondissementSelect` (posé en phase 1). La synchronisation dans les deux
  sens et le filtrage effectif (T3.2) découlent mécaniquement de l'unicité de
  l'état — aucune plomberie supplémentaire.

### Couleurs des catégories de pistes (annexe 1)

Suite au feedback de la phase 1 (codes hexadécimaux du rapport différents de
ceux du code), **ce fichier est la source de vérité des couleurs** ; le code
(`src/lib/categories.js`) et le rapport reprennent exactement ces valeurs,
celles suggérées par l'annexe 1 de l'énoncé :

| Catégorie | Couleur |
|-----------|---------|
| REV (Réseau express vélo) | `#2AC7DD` |
| Voie partagée | `#84CA4B` |
| Voie protégée | `#025D29` |
| Sentier polyvalent | `#B958D9` |

Ces couleurs servent au tracé des pistes sur fond de carte (contenu
graphique) ; les textes de la légende et du panneau récapitulatif restent en
`#15211c`/`#51625b` sur fond blanc (ratios AA+ documentés en phase 1). Le
graphique des passages utilise le vert primaire du thème (`#15653f`).

## Accessibilité — compléments phase 2

- Modales : `role="dialog"` + `aria-modal`, fermeture par Échap et par bouton,
  focus déplacé à l'ouverture puis rendu à l'élément déclencheur.
- Récapitulatif du réseau et total des passages en `aria-live="polite"` ;
  boutons 4 saisons avec `aria-pressed`.
- Cartes : `role="application"` + `aria-label` descriptif ; la carte des
  territoires est un raccourci pointeur, le menu déroulant reste l'accès
  clavier/lecteur d'écran équivalent (double commande synchronisée).
- Boutons d'action des tableaux libellés par ligne (`aria-label` « Voir les
  passages du compteur X »).

## Conventions Git — phase 2

Identiques à la phase 1 : préfixe `[IA]` sur les commits contenant du code
généré/assisté, `Signed-off-by` sur chaque commit, une entrée `PROMPTS.md`
par commit `[IA]`, branches `feature/p2-b1…`/`b2…`/`b3…` fusionnées dans
`main`, tag `phase2-submission` sur le commit de remise.
