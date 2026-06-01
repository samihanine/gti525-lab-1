/**
 * Réponses simulées de Vélobot (mode démo). En phase 3, ces réponses seront
 * produites par un modèle génératif ancré sur l'API REST. Ici, on associe des
 * mots-clés à une réponse pré-rédigée.
 */
export const suggestions = [
  "Quelle a été la piste la plus achalandée en juillet 2024 ?",
  "Y a-t-il une fontaine près du Parc Lafontaine ?",
  "Combien de kilomètres de pistes protégées dans Le Plateau-Mont-Royal ?",
  "Compare les passages 2023 vs 2024 pour le Pont Jacques-Cartier.",
];

const rules = [
  {
    test: /achaland|populaire|fréquent/i,
    answer:
      "En démo : le secteur le plus achalandé relevé est Plateau-Mont-Royal, le compteur le plus actif y étant « Rachel / Papineau ». Les passages réels seront branchés sur l'API en phase 3.",
  },
  {
    test: /fontaine|eau|boire/i,
    answer:
      "Oui : plusieurs fontaines sont répertoriées dans Le Plateau-Mont-Royal, dont à proximité du Parc La Fontaine. Consultez la page « Points d'intérêt » et filtrez par arrondissement.",
  },
  {
    test: /protég|kilomèt|\bkm\b|longueur/i,
    answer:
      "En démo : la page « Réseau cyclable » calcule la longueur cumulée par type de voie. Filtrez par arrondissement pour obtenir les pistes protégées du Plateau-Mont-Royal.",
  },
  {
    test: /compare|2023|2024|passage/i,
    answer:
      "La comparaison des passages annuels nécessitera les données horaires des compteurs, intégrées via l'API en phase 2. En phase 1, seules les positions et le statut des compteurs sont disponibles.",
  },
];

export function getBotResponse(question) {
  const rule = rules.find((r) => r.test.test(question));
  return (
    rule?.answer ??
    "Je suis encore en mode démonstration : je répondrai à partir des données réelles une fois l'API et le modèle branchés (phases 2-3). Essayez l'une des suggestions proposées."
  );
}
