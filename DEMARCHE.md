# Journal de démarche — MTL Vélo (Phase 1)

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
