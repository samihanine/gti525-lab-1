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

### Accessibilité

_Section complétée en fin de phase (contrastes WCAG, navigation clavier)._
