/**
 * Les noms d'arrondissements diffèrent légèrement selon la source : le GeoJSON
 * du réseau utilise des tirets demi-cadratins (« Rosemont–La Petite-Patrie »)
 * et l'article (« Le Plateau-Mont-Royal ») alors que territoires.csv écrit
 * « Rosemont-La Petite-Patrie » et « Plateau-Mont-Royal ». On normalise donc
 * les deux côtés avant de comparer.
 */
export function normaliserArrondissement(nom) {
  return (nom || "")
    .toLowerCase()
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2019/g, "'")
    .replace(/^le /, "")
    .trim();
}

export function memeArrondissement(a, b) {
  return normaliserArrondissement(a) === normaliserArrondissement(b);
}
