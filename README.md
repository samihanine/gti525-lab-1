# MTL Vélo — Phase 2 (cartographie et API dorsale)

Application web client-serveur qui permet d'explorer le réseau cyclable de
Montréal : carte interactive des pistes, compteurs de passages (avec
graphiques), points d'intérêt et sélection par arrondissement, à partir des
données ouvertes de la Ville. Projet du cours **GTI525** (ÉTS).

- **Frontale :** React + Vite + Tailwind CSS, cartes Leaflet, graphiques Chart.js.
- **Dorsale :** Node.js + Express (port 8080), SQLite (better-sqlite3), validation Zod.

## Prérequis

- [Bun](https://bun.sh) (ou Node 18+ avec `npm`)
- Node.js 18+ (exécute le serveur, l'import et les tests)

## Démarrage rapide

```bash
bun install          # 1. dépendances
bun run db:import    # 2. crée data/comptage_velo.db (~2 M de passages)
bun run start        # 3. construit la frontale et démarre le serveur
```

L'application complète (frontale + API) est alors sur
[http://localhost:8080/](http://localhost:8080/).

## Développement

Deux processus, à lancer en parallèle :

```bash
bun run dev:api   # API Express sur :8080 (node --watch)
bun run dev       # Vite sur :5173, proxifie /gti525 vers :8080
```

## API REST

Base : `http://localhost:8080/gti525/v1`

| Route | Description |
|-------|-------------|
| `GET /compteurs/` | Collection des compteurs (JSON) |
| `GET /compteurs/:id/passages?debut=YYYYMMDD&fin=YYYYMMDD` | Passages du compteur agrégés **par jour** sur la période (calcul délégué à SQLite) |
| `GET /pistes` | Réseau cyclable complet (GeoJSON) |
| `GET /pointsdinteret` | Points d'intérêt (poi.csv converti en JSON) |

Erreurs : statut approprié (400 paramètres invalides, 404 ressource inconnue,
500 erreur interne) et corps `{ "erreur": "…" }` — jamais de stack trace.

## Base de données

Les passages horaires 2022-2026 (`data/comptage_velo_*.csv`) sont importés
dans SQLite (`data/comptage_velo.db`, non versionnée) par
`scripts/import-db.js`, réimplémentation Node du script Python fourni avec
l'énoncé (`data/import_sqlite.py`, conservé pour référence) : même table
`comptage_velo`, plus un index `(id_compteur, date_heure)`.

## Tests

Tests fonctionnels de l'API (`node:test` + supertest), à lancer après avoir
créé la base :

```bash
bun run test
```

## Structure du projet

```
server/
  app.js            Application Express (exportée pour les tests)
  index.js          Point d'entrée (listen :8080)
  routers/          Une route par ressource (compteurs, pistes, poi)
  controllers/      Validation (Zod) et orchestration
  models/           Accès aux données (SQLite, CSV, GeoJSON)
  tests/            Tests fonctionnels de l'API
scripts/import-db.js  Import CSV → SQLite
data/               Données côté serveur (CSV, GeoJSON, base SQLite)
public/data/        Données servies au client (territoires.csv/.geojson)
src/
  components/ui/      Design system (Button, Card, Table, Modal, …)
  components/common/  Partagés (LeafletMap, MarkersMapModal, ArrondissementMap, …)
  data/               Hooks d'accès à l'API (useCompteurs, usePoi, useReseauGeo)
  lib/                cn, csv, format, categories (annexe 1), arrondissements
  pages/<page>/       Une page par dossier, avec ses sous-composants
```

## Données

- `data/compteurs.csv` — compteurs de passages (enrichi d'une colonne
  *Arrondissement* par jointure spatiale hors ligne, phase 1).
- `data/poi.csv` — fontaines à boire.
- `data/reseau_cyclable.geojson` — réseau cyclable complet (~9 500 segments),
  catégorisé côté client selon l'annexe 1 de l'énoncé.
- `data/comptage_velo_*.csv` — passages horaires 2022-2026 (source de la base).
- `public/data/territoires.csv` / `.geojson` — arrondissements et villes liées
  (menus de filtre et carte cliquable), servis statiquement.

## Démarche

Voir [`DEMARCHE.md`](./DEMARCHE.md) (parcours, décisions techniques,
accessibilité, répartition) et [`PROMPTS.md`](./PROMPTS.md) (journal des
prompts — rubriques Frontale, Dorsale et Revue critique).
