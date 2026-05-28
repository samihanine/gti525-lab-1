# Journal des prompts — Parcours augmenté par l'IA

Chaque entrée documente : le prompt, l'outil et le modèle, la sortie obtenue, les modifications humaines et le jugement critique.

---

## Entrée 1 — Cadrage du projet et squelette React + Bun

**Date :** 2026-05-29  
**Membre(s) :** _[à compléter]_  
**Outil :** Cursor  
**Modèle :** _[ex. Composer / Claude — à préciser selon la session]_

### Contexte fourni à l'assistant (énoncé du laboratoire)

```
1. Contexte et vision du projet
La mobilité urbaine durable est un enjeu central pour les villes contemporaines, et le vélo en représente l'un des piliers. Le projet de laboratoire de GTI525 consiste à concevoir « MTL Vélo », une application web qui permet de visualiser et d'explorer les données du réseau cyclable de la Ville de Montréal: pistes cyclables, compteurs de passages et points d'intérêt utiles aux cyclistes (fontaines à boire, ateliers de réparation, etc.).

Le projet est divisé en trois phases successives. La phase 1 est consacrée à la conception et à la réalisation de la partie frontale (front-end) de l'application: structure des pages, navigation, affichage tabulaire des données et préparation de l'intégration cartographique des phases suivantes. D'autres fonctionnalités viendront enrichir l'application dans les prochaines phases du projet.

Deux parcours équivalents sont également valorisés:
- Parcours avec IA: utilisation d'assistants génératifs (Copilot, Claude, Cursor, ChatGPT, etc.)...
- Parcours sans IA: appui sur la documentation officielle...

[... sections 2 à 4 identiques à DEMARCHE.md, entrée 1 ...]

5. Contenu attendu du rapport
[contenu du rapport]

6. Grille d'évaluation
[...]

7. Politique d'utilisation de l'IA
[...]

Annexe 1 - Maquettes (figures 1 à 7)
```

### Prompt utilisé (initialisation du dépôt)

```
Crée la base d'un projet React avec Bun.

Consignes :
- Utiliser React
- Utiliser Tailwind CSS
- Garder une structure simple
- Créer les fichiers de base nécessaires au projet
- Ne pas créer le contenu réel des pages
- Préparer seulement des pages vides ou des placeholders simples
- Permettre à chaque membre de l'équipe de créer sa propre page ensuite
- Respecter l'énoncé sans ajouter de fonctionnalités non demandées
- Ne pas complexifier l'architecture
- Ne pas utiliser de données fictives détaillées
- Ne pas écrire de contenu marketing ou rédactionnel
- Fournir uniquement le code et l'arborescence des fichiers
- Utiliser Bun pour l'installation et les scripts
```

### Sortie obtenue (résumé)

- Projet **Vite + React** avec scripts `bun install`, `bun run dev`, `bun run build`.
- **Tailwind CSS v4** (`@tailwindcss/vite`, variables `@theme` pour couleurs).
- **React Router** : 6 routes (accueil, à propos, réseau cyclable, statistiques, POI, assistant).
- Composants `Layout` (header / main / footer), `Nav` (états hover et actif via `NavLink`), `PagePlaceholder`.
- Un fichier par page dans `src/pages/`.
- `README.md` minimal (installation et lancement).
- Build de production validé (`bun run build`).

### Modifications apportées par l'humain

_[À compléter après relecture : ajustements de couleurs, textes, structure de dossiers, etc.]_

### Jugement critique

| Critère | Évaluation |
|--------|------------|
| **Justesse** | Aligné sur T1.1 (pages) et T1.2 (navigation). T2 et layout filtres/gauche non implémentés — conforme au scope du prompt. |
| **Sécurité** | Pas de chargement de données externes à ce stade ; pas de `dangerouslySetInnerHTML`. |
| **Lisibilité** | Structure plate, un fichier par responsabilité ; facile à attribuer par membre. |
| **Performance** | Bundle Vite standard ; pas de dépendances superflues. |
| **Conformité** | Respect des consignes « pas de contenu marketing », placeholders uniquement. |

**Verdict :** **Accepté avec relecture** — base retenue pour démarrer la phase 1. Les couleurs du thème devront être vérifiées avec WebAIM (T1.3) avant soumission. Le choix React vs HTML pur devra être justifié dans le rapport (R1).

**Commit suggéré :** `[IA] Initialiser squelette React, Tailwind et routage multi-pages`

---

## Entrée 2 — Création de DEMARCHE.md et PROMPTS.md

**Date :** 2026-05-29  
**Membre(s) :** _[à compléter]_  
**Outil :** Cursor  
**Modèle :** _[à préciser]_

### Prompt utilisé

```
faiw le DEMARCHE.md et le PROMPT.md avec comme premier compte ce que je viens de te donner (remplace le contenu du rapport par [contenu du rapport]
```

### Sortie obtenue (résumé)

- Fichier `DEMARCHE.md` : déclaration du parcours IA, justification, entrée 1 avec énoncé condensé (section 5 = `[contenu du rapport]`), décision technique sur le squelette React.
- Fichier `PROMPTS.md` : entrée 1 (cadrage + prompt squelette), entrée 2 (ce prompt), gabarits pour les entrées suivantes.

### Modifications apportées par l'humain

_[À compléter : noms des membres, modèle exact, compléments au journal]_

### Jugement critique

| Critère | Évaluation |
|--------|------------|
| **Justesse** | Répond à T3.1 et T3.A.1 ; traçabilité du premier prompt et du contexte labo. |
| **Transparence** | L'énoncé complet est référencé ; la section rapport est explicitement masquée pour ne pas dupliquer le futur PDF. |

**Verdict :** **Accepté** — à enrichir avec les noms des membres et au moins trois entrées critiques par membre avant la remise.

---

## Entrées suivantes

| # | Tâche | Statut |
|---|--------|--------|
| 3 | _[ex. Thème WCAG, T1.3]_ | À faire |
| 4 | _[ex. Tableaux compteurs, T2.1]_ | À faire |
| … | | |

_Réflexion globale sur l'évolution des prompts : à rédiger dans le rapport (section R4), pas ici._
