# MTL Vélo — Phase 3 (sécurité et assistant conversationnel)

Application web client-serveur qui permet d'explorer le réseau cyclable de
Montréal : carte interactive des pistes, compteurs de passages (avec
graphiques), points d'intérêt, sélection par arrondissement, comptes
utilisateurs et assistant conversationnel « Vélobot », à partir des données
ouvertes de la Ville. Projet du cours **GTI525** (ÉTS).

- **Frontale :** React + Vite + Tailwind CSS, cartes Leaflet, graphiques Chart.js.
- **Dorsale :** Node.js + Express (port 8080), SQLite (better-sqlite3), validation Zod.
- **Sécurité :** comptes locaux, mots de passe hachés (bcrypt), jetons JWT signés.
- **Vélobot :** modèle de langage appelé côté serveur, réponses ancrées sur la
  base par appel d'outils.

## Prérequis

- [Bun](https://bun.sh) (ou Node 18+ avec `npm`)
- Node.js 20.12+ (exécute le serveur, l'import et les tests ; la lecture native
  du fichier `.env` en dépend)

## Démarrage rapide

```bash
bun install                # 1. dépendances
cp .env.example .env       # 2. variables d'environnement (voir ci-dessous)
bun run db:import          # 3. crée data/comptage_velo.db (~2 M de passages, ~6 s)
bun run start              # 4. construit la frontale et démarre le serveur
```

L'application complète (frontale + API) est alors sur
[http://localhost:8080/](http://localhost:8080/).

## Variables d'environnement

Toutes les valeurs sensibles sont lues depuis `.env`, qui **n'est pas versionné**.
Le modèle à copier est [`.env.example`](./.env.example) (le « `.env-example` » de
l'énoncé) : il documente chaque variable, sans aucune valeur.

| Variable | Obligatoire | Rôle |
|----------|-------------|------|
| `JWT_SECRET` | oui | Clé de signature des jetons. Le serveur refuse de démarrer sans elle — pas de secret par défaut. |
| `JWT_DUREE_HEURES` | non (24) | Durée de vie des jetons. |
| `BCRYPT_ROUNDS` | non (12) | Coût du hachage (minimum exigé : 10). |
| `OPENAI_API_KEY` | non | Clé du fournisseur de modèle, utilisée par le Vélobot **côté serveur uniquement**. Sans elle, l'application démarre et seule la route `/assistant` répond 503. |
| `OPENAI_MODELE` | non (`gpt-4.1-mini`) | Modèle appelé par le Vélobot. |
| `PORT` | non (8080) | Port d'écoute. |

Générer une clé de signature :

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

## Développement

Deux processus, à lancer en parallèle :

```bash
bun run dev:api   # API Express sur :8080 (node --watch)
bun run dev       # Vite sur :5173, proxifie /gti525 vers :8080
```

## API REST

Base : `http://localhost:8080/gti525/v1`. La racine est auto-documentée : un
`GET` sur `/gti525/v1/` renvoie la liste complète des points de terminaison,
leurs paramètres et leur éventuelle protection.

| Route | Description |
|-------|-------------|
| `GET /` | Documentation de l'API (verbes, paramètres, routes protégées) |
| `POST /auth/inscription` · `POST /auth/connexion` | Crée un compte / ouvre une session, renvoie un jeton |
| `GET /auth/moi` 🔒 | Identité portée par le jeton |
| `GET /compteurs` | Liste paginée : `page`, `limite`, `nom`, `arrondissement`, `implantation`, `tri`, `ordre` |
| `GET /compteurs/:id` | Fiche d'un compteur, sans ses passages |
| `GET /compteurs/:id/passages` | Passages agrégés : `debut`, `fin` (YYYY-MM-DD), `intervalle` (`jour`, `semaine`, `mois`) |
| `GET /pointsdinteret` | Liste paginée : `page`, `limite`, `nom`, `type`, `arrondissement` |
| `GET /pointsdinteret/:id` | Un point d'intérêt |
| `POST` · `PUT /:id` · `DELETE /:id` sur `/pointsdinteret` 🔒 | Création, remplacement, suppression |
| `GET /pistes` | FeatureCollection GeoJSON : `arrondissement`, `categorie`, `populaireDebut` + `populaireFin` |
| `POST /assistant` | Question au Vélobot (3 à 1000 caractères) |
| `POST /assistant/signalement` | Signale une réponse de l'assistant |

🔒 = jeton requis : en-tête `Authorization: Bearer <jeton>`. Sans jeton ou avec
un jeton invalide, la réponse est 401.

Erreurs : statut approprié (400 paramètres invalides, 401 non authentifié,
404 ressource inconnue, 429 trop de requêtes, 500 erreur interne) et corps
`{ "erreur": "…" }` — jamais de stack trace.

Exemple :

```bash
# Ouvrir une session, puis créer un point d'intérêt
JETON=$(curl -s -X POST http://localhost:8080/gti525/v1/auth/connexion \
  -H 'Content-Type: application/json' \
  -d '{"courriel":"demo@ets.ca","motDePasse":"motdepasse123"}' | jq -r .jeton)

curl -X POST http://localhost:8080/gti525/v1/pointsdinteret \
  -H "Authorization: Bearer $JETON" -H 'Content-Type: application/json' \
  -d '{"type":"fontaine","nom":"Parc test","etat":"Fonctionnelle",
       "latitude":45.52,"longitude":-73.58}'
```

## Vélobot

La vue « Assistant » répond en français aux questions sur les données du projet.
Le mécanisme est décrit dans `DEMARCHE.md` : le modèle n'a **aucun accès** à la
base, il dispose d'outils qui exécutent des requêtes préparées et lui renvoient
du JSON. Chaque réponse indique les données consultées et peut être signalée.
Sans donnée disponible, l'assistant refuse explicitement de répondre.

La clé d'API vit uniquement sur le serveur. Garde-fous en place : question bornée
à 1000 caractères, limitation de débit à 10 questions par minute et par adresse
IP, journalisation sans données personnelles dans `server/logs/`.

## Base de données

`scripts/import-db.js` construit `data/comptage_velo.db` (non versionnée) :

- `comptage_velo` — passages horaires 2022-2026, index `(id_compteur, date_heure)` ;
- `compteurs`, `points_interet`, `pistes` — données de référence, indexées sur
  les colonnes réellement filtrées ;
- `piste_arrondissement` — rattachement spatial calculé à l'import
  (`scripts/spatial.js`), qui rend possible la requête des pistes populaires ;
- `utilisateurs` — créée en `IF NOT EXISTS` : réimporter les données ouvertes ne
  détruit pas les comptes.

Le script est relançable : `bun run db:import`.

## Tests

Tests fonctionnels de l'API (`node:test` + supertest), à lancer après avoir créé
la base et renseigné `.env` :

```bash
bun run test
```

Ils couvrent la pagination, les filtres et le tri délégués à la base, les
intervalles d'agrégation, les pistes populaires, l'inscription et la connexion,
le refus 401 (sans jeton et avec jeton falsifié), le cycle complet du CRUD et la
validation des entrées de l'assistant. Les tests n'appellent pas le fournisseur
de modèle : ils restent hors ligne.

## Structure du projet

```
server/
  app.js            Application Express (exportée pour les tests)
  index.js          Point d'entrée (listen :8080)
  config.js         Configuration et secrets (lecture de .env)
  routers/          Une route par ressource (+ racine, auth, assistant)
  controllers/      Validation (Zod) et orchestration
  middlewares/      Jeton Bearer, limitation de débit
  services/         Authentification (bcrypt, JWT), journal, Vélobot
  models/           Accès aux données (requêtes préparées SQLite)
  tests/            Tests fonctionnels de l'API
scripts/
  import-db.js      Import CSV/GeoJSON → SQLite
  spatial.js        Rattachement point-dans-polygone des pistes
data/               Données côté serveur (CSV, GeoJSON, base SQLite)
public/data/        Données servies au client (territoires.csv/.geojson)
src/
  auth/               État de session partagé (contexte React)
  components/ui/      Design system (Button, Card, Table, Modal, …)
  components/common/  Partagés (LeafletMap, MarkersMapModal, Pagination, …)
  data/               Accès à l'API (compteurs, poi, reseau, auth, assistant)
  hooks/              useApi, useDataset, useValeurDifferee
  lib/                api (client REST), cn, csv, format, categories
  pages/<page>/       Une page par dossier, avec ses sous-composants
```

## Données

- `data/compteurs.csv` — compteurs de passages (enrichi d'une colonne
  *Arrondissement* par jointure spatiale hors ligne, phase 1).
- `data/poi.csv` — fontaines à boire (points de départ ; la table est ensuite
  enrichie par le CRUD de l'interface).
- `data/reseau_cyclable.geojson` — réseau cyclable complet (~9 500 segments),
  catégorisé selon l'annexe 1 de l'énoncé.
- `data/comptage_velo_*.csv` — passages horaires 2022-2026 (source de la base).
- `public/data/territoires.csv` / `.geojson` — arrondissements et villes liées
  (menus de filtre, carte cliquable et rattachement spatial), servis
  statiquement.

## Démarche

Voir [`DEMARCHE.md`](./DEMARCHE.md) (parcours, décisions techniques, design de
l'assistant, accessibilité, répartition) et [`PROMPTS.md`](./PROMPTS.md) (journal
des prompts — rubriques Dorsale, Sécurité, Frontale, Fonctionnalité
conversationnelle et Revue critique).
