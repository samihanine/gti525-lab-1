# MTL Vélo — Phase 1 (frontale)

Application web (React + Vite + Tailwind) qui permet d'explorer le réseau cyclable
de Montréal : pistes, compteurs de passages et points d'intérêt, à partir des
données ouvertes de la Ville. Projet du cours **GTI525** (ÉTS).

## Prérequis

- [Bun](https://bun.sh) (ou Node 18+ avec `npm`)

## Installation

```bash
bun install
```

## Développement

```bash
bun run dev
```

L'application est servie sur `http://localhost:5173`. Les appels `/gti525`
sont proxifiés vers le serveur dorsal (à démarrer en parallèle) :

```bash
bun run dev:api
```

## Serveur (phase 2)

Le serveur Express sert la frontale construite et l'API sur
`http://localhost:8080/` :

```bash
bun run start   # vite build + node server/index.js
```

## Base de données (phase 2)

Les passages horaires 2022-2026 (`data/comptage_velo_*.csv`) sont importés
dans une base SQLite (`data/comptage_velo.db`, non versionnée) :

```bash
bun run db:import
```

Le script `scripts/import-db.js` réimplémente en Node le script Python fourni
avec l'énoncé (`data/import_sqlite.py`, conservé pour référence) : même table
`comptage_velo`, avec en plus un index `(id_compteur, date_heure)`.

## Tests (phase 2)

Quatre tests fonctionnels de l'API (`node:test` + supertest), à lancer après
avoir créé la base :

```bash
bun run test
```

## Build de production

```bash
bun run build
bun run preview
```

## Structure du projet

```
public/data/        Données chargées côté client (CSV + projection JSON du réseau)
src/
  components/ui/      Design system (Button, Card, Table, Input, Select, …)
  components/layout/  Header, Nav, Footer, Container, gabarit des pages de données
  components/common/  Composants partagés (PageHeader, StatCard, MapLink, …)
  data/               Accès aux données (hooks useCompteurs, usePoi, useReseau, …)
  hooks/              useDataset (fetch + état), useSortableData (tri)
  lib/                cn (classes), csv (parseur), format (nombres)
  pages/<page>/       Une page par dossier, avec ses sous-composants
```

## Données

- `compteurs.csv` — compteurs de passages (enrichi d'une colonne *Arrondissement*
  par jointure spatiale hors ligne avec `territoires.geojson`).
- `poi.csv` — fontaines à boire.
- `territoires.csv` — arrondissements et villes liées (menus de filtre).
- `reseau_segments.json` — projection compacte de `reseau_cyclable.geojson`
  (champs utiles aux statistiques et aux filtres ; le GeoJSON complet sera utilisé
  par la carte en phase 2).

## Démarche

Voir [`DEMARCHE.md`](./DEMARCHE.md) (parcours, accessibilité, répartition) et
[`PROMPTS.md`](./PROMPTS.md) (journal des prompts — parcours augmenté par l'IA).
