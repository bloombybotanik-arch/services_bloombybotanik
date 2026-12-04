/**
 * Formatage unique des prix TTC affichés (cartes d'offre, barre collante, panier).
 * - Supprime les « ,00 » : 269 → « 269 € »
 * - Garde les centimes quand il y en a : 89.67 → « 89,67 € »
 * - Espace insécable entre le montant et « € » (jamais coupé en fin de ligne).
 */
export function formatPrice(amount: number, lang: 'fr' | 'en' | 'de' | string = 'fr'): string {
  const cents = Math.round(Number(amount || 0) * 100);
  const value = cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
  if (lang === 'en') return `€${value}`;
  return `${value.replace('.', ',')}\u00A0€`;
}
