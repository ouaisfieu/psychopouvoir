// Espaces insécables à la française, appliquées aux seuls nœuds de texte.
const NB = "\u00a0";
const FINE = "\u202f";
export function typo(t) {
  return t
    .replace(/'/g, "’")
    .replace(/« /g, "«" + NB)
    .replace(/ »/g, NB + "»")
    .replace(/ ([;!?])/g, FINE + "$1")
    .replace(/ :/g, NB + ":")
    .replace(/(\d) (?=\d{3}(?!\d))/g, "$1" + FINE)
    .replace(/(\d) (?=(%|€|\$|Md|M€|M\$|M A\$|millions?|milliards?|ans\b|heures?\b|h\b|min\b|s\b|secondes?\b|minutes?\b))/g, "$1" + NB)
    .replace(/\b(n°|art\.|p\.) (?=\d)/g, "$1" + NB);
}
