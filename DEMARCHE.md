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

# Phase 3 — Sécurité et assistant conversationnel

## Parcours (T7.1)

L'équipe **conserve le parcours augmenté par l'IA**, déclaré à la phase 1 et
reconduit à la phase 2. La phase 3 y ajoute une dimension nouvelle : l'IA
devient aussi un **composant de l'application** (le Vélobot), et plus seulement
un outil de développement. Les deux usages sont tracés séparément — les prompts
de développement dans `PROMPTS.md`, le prompt système du Vélobot et ses
itérations dans la rubrique « Fonctionnalité conversationnelle » du même
fichier.

Justification du maintien : la phase 3 concentre les risques que la relecture
critique sert précisément à attraper — vérification de signature de jeton,
injection SQL dans un `ORDER BY` paramétré, secrets, et chiffres inventés par un
modèle de langage. Chaque cas est documenté avec la correction apportée.

## Équipe et répartition — phase 3

| Membre | Bloc | Tâches principales |
|--------|------|--------------------|
| Maissane T. | B1 | Base complète en SQLite, API paginée, filtrée et auto-documentée, requête géospatiale (T1, T2.1-T2.4, T3) |
| Max Chmt | B2 | Secrets, comptes et jetons, routes protégées, CRUD des points d'intérêt, limitation de débit, journalisation, tests (T2.5, T4, garde-fous de T6.5) |
| Sami Hanine | B3 | Vélobot (dorsal et vue), frontale enrichie : session, CRUD, pagination par l'API, pistes populaires (T5, T6) |

Comme aux phases précédentes : trois séries de commits successives, chacune
prolongeant la précédente, et un tag annoté `phase3-submission` sur le commit de
remise.

## Décisions techniques — Dorsale

### Toutes les données dans SQLite, y compris les pistes

- **Intention :** répondre à T1.2 — filtrage et pagination délégués à la base,
  aucune collection complète chargée en mémoire pour être filtrée en JavaScript.
- **Alternatives :** garder les CSV et le GeoJSON en mémoire et paginer en
  JavaScript (le plus rapide à écrire, mais explicitement exclu par l'énoncé) ;
  déplacer le GeoJSON dans une base géospatiale (PostGIS) — hors sujet pour un
  projet mono-poste.
- **Choix retenu :** quatre tables (`compteurs`, `points_interet`, `pistes`,
  `comptage_velo`) plus une table de liaison `piste_arrondissement`, créées par
  `scripts/import-db.js`. La géométrie et les propriétés d'origine des pistes
  sont conservées en JSON dans la table : la route `/pistes` reconstruit une
  `FeatureCollection` fidèle, et la frontale n'a pas changé de contrat.

### Requête géospatiale : rattachement calculé à l'import

- **Intention :** T3.2 demande les pistes « traversant » les trois
  arrondissements les plus fréquentés, or SQLite n'a pas de type géospatial.
- **Alternatives :** l'extension SpatiaLite (`ST_Intersects`) — un binaire de
  plus à installer sur trois postes et pour la démonstration ; comparer le nom
  d'arrondissement porté par le GeoJSON — insuffisant, il n'en donne qu'un seul
  par segment et l'écrit avec des tirets incompatibles avec `territoires.csv`.
- **Choix retenu :** le « calcul applicatif documenté » que l'énoncé autorise.
  À l'import, chaque sommet des 9 485 pistes est testé contre les polygones des
  arrondissements (`scripts/spatial.js`, point-dans-polygone avec pré-filtrage
  par boîte englobante) ; les 9 668 rattachements obtenus — dont 190 pistes à
  cheval sur deux arrondissements — sont enregistrés une fois pour toutes. La
  requête des pistes populaires reste donc du SQL pur, et le classement
  (Σ passages / N compteurs) est calculé par la base.

## Décisions techniques — Sécurité

### Authentification locale, jeton JWT signé

- **Intention :** T4.1 à T4.3 — comptes, mots de passe hachés, routes d'écriture
  protégées.
- **Alternatives :** OAuth Google, permis par l'énoncé — écarté : il nous ferait
  dépendre d'un service externe et d'un domaine déclaré pour la démonstration,
  sans rien apprendre de plus sur la vérification de jetons ; sessions en base
  avec cookie — ajoute un état serveur à invalider, alors que l'énoncé demande un
  jeton porteur.
- **Choix retenu :** authentification locale, `bcrypt` à 12 rounds (minimum exigé
  10) et JWT `HS256` valable 24 h. L'algorithme est **imposé** à la
  vérification, ce qui ferme l'attaque « alg: none », et la signature est
  vérifiée (`jwt.verify`) et non simplement décodée. Le compromis du stockage du
  jeton côté navigateur (`localStorage`, revalidé au démarrage par `/auth/moi`)
  est expliqué dans `src/auth/AuthContext.jsx`.

### Prévention des injections, y compris dans le tri

- **Intention :** aucune valeur venant du client ne doit entrer dans une chaîne
  SQL (pénalité P8).
- **Choix retenu :** requêtes préparées et paramètres liés partout. Les deux
  seuls endroits où du SQL est composé — l'expression de regroupement des
  passages (`jour`/`semaine`/`mois`) et la colonne de tri des compteurs — passent
  par une table d'expressions **constantes** indexée par une valeur validée par
  `z.enum` : une clé inconnue donne 400, jamais une interpolation.

## Décisions techniques — Fonctionnalité conversationnelle (T7.3)

### Architecture : appel d'outils, jamais de SQL écrit par le modèle

- **Intention :** T6.4 — l'assistant ne doit pas inventer de chiffres.
- **Alternatives :** *text-to-SQL* (le modèle écrit la requête) — surface
  d'injection maximale et colonnes inventées dès que la question sort du cadre ;
  RAG sur un export textuel des données — 4 ans de comptages horaires n'entrent
  dans aucune fenêtre de contexte, et un extrait forcerait le modèle à
  extrapoler.
- **Choix retenu :** *tool-calling*. Six outils, chacun adossé à une requête
  préparée de `server/models/assistant.js` ; le modèle choisit l'outil et ses
  paramètres, reçoit du JSON et rédige. Tous les chiffres viennent donc de la
  base.

### Outils reconnus et format de réponse

| Outil | Question type |
|-------|---------------|
| `statistiques_passages` | « Combien de passages sur Berri1 en juin 2024 ? » |
| `comparer_periodes` | « Le trafic a-t-il augmenté entre juin 2023 et juin 2024 ? » |
| `compteurs_les_plus_achalandes` | « Quel compteur a été le plus achalandé en juillet 2024 ? » |
| `arrondissements_les_plus_frequentes` | « Quels arrondissements sont les plus fréquentés cet été ? » |
| `reseau_de_l_arrondissement` | « Combien de kilomètres de voies protégées dans Le Plateau ? » |
| `points_interet_proches` | « Y a-t-il une fontaine près de Rachel / Papineau ? » |

La réponse renvoyée par `POST /assistant` contient le texte, la liste des outils
consultés (affichée à l'utilisateur comme sources) et un identifiant qui sert de
clé au signalement (T6.6).

### Cas non traités et refus

Trois situations conduisent à un refus explicite, formulé mot pour mot
« Je ne peux pas répondre à cette question avec les données disponibles. » :

1. **Hors périmètre** (météo, itinéraires, autre ville) — le prompt système donne
   la liste exacte des données disponibles et leurs bornes de dates.
2. **Période hors couverture** — les comptages vont du 2022-01-01 au 2026-03-31.
   « Combien de passages en 2019 ? » est refusé au lieu d'être extrapolé.
3. **Garde-fou final** — toute réponse contenant un chiffre alors qu'aucun outil
   n'a été appelé est remplacée par le refus. Mieux vaut un refus qu'un chiffre
   inventé (pénalité P10).

Une quatrième situation n'est pas un refus mais une demande de précision :
« Combien de passages sur Rachel ? » correspond à sept compteurs. L'outil renvoie
la liste des candidats et l'assistant fait préciser, au lieu de choisir.

### Exemples vérifiés

| Question | Réponse (extrait) | Vérification |
|----------|-------------------|--------------|
| Passages sur Berri1 en juin 2024 | « 170 375 passages […] moyenne de 5 679 par jour » | identique à la requête SQL directe |
| Compteur le plus achalandé en juillet 2024 | « Berri1 […] 193 355 passages » | identique au classement de l'API |
| Kilomètres de pistes dans Le Plateau | « 58,5 km […] voies protégées (14,7 km) » | identique à `reseau_de_l_arrondissement` |
| Fontaine la plus proche de Rachel / Papineau | « La Fontaine […] à environ 146 mètres » | distance recalculée à la main |
| « Quelle est la météo demain ? » | refus explicite | comportement attendu |

Les échecs constatés et leurs correctifs sont consignés dans `PROMPTS.md`
(rubriques « Fonctionnalité conversationnelle » et « Revue critique »).

## Accessibilité — compléments phase 3

- Formulaires d'authentification et du CRUD : `<label>` associé à chaque champ,
  `autocomplete` renseigné, messages d'erreur en `role="alert"`, aide du mot de
  passe reliée par `aria-describedby`.
- Fil de conversation du Vélobot en `aria-live="polite"` ; l'attente est
  annoncée par un `role="status"`.
- La navigation vers les pages de connexion et d'inscription passe par des
  `<Link>` (et non des boutons) : ouverture dans un nouvel onglet et annonce
  correcte par les lecteurs d'écran.
- Boutons d'écriture des tableaux libellés par ligne (`aria-label` « Modifier X »,
  « Supprimer X »).

## Conventions Git — phase 3

Identiques aux phases précédentes : préfixe `[IA]` sur les commits contenant du
code généré ou assisté, `Signed-off-by` sur chaque commit, une entrée
`PROMPTS.md` par commit `[IA]`, et tag annoté `phase3-submission` sur le commit
de remise.
