# Audit Prix, Frais de Port, TVA, Flux Stripe & Mentions Légales (`P0.1`)

Date : 2026-12-04  
Périmètre : Application React/TypeScript SPA `bloombybotanik.com` (`src/`, `public/feed/`, `index.html`, `server.ts`)  
Règles de référence : Arbitrages 0.1–0.3 & Arbitrages 1–3 validés.

---

## 1. Tableau exhaustif des anomalies détectées et statut de correction

| Page / Fichier | Élément | Affiché avant | Attendu | Corrigé (Oui/Non) | Notes |
| --- | --- | --- | --- | --- | --- |
| `src/config/paymentLinks.ts` | Routage Stripe `coffret` & `solo` | `kit-souverainete` et `pack-signature` redirigés vers le lien Stripe Coffret `269 €` | Uniquement `[coffret-decouverte-bloomlab ×1]` et `[bloomlab / bloomlab-solo ×1]` (strictement par ID et quantité = 1) | **Oui** | Vérifié par tests unitaires (`tests/paymentAndShipping.test.ts`). |
| `src/components/CartDrawer.tsx` | Fallback ID article | Fallback `'coffret-decouverte-bloomlab'` quand `id` absent | Fallback `'kit-demarrage'` pour ne jamais router un kit tiers vers Stripe Coffret | **Oui** | Vérifié sur `CartDrawer.tsx`. |
| `src/CartContent.tsx` | Bouton Stripe sur panier non-Stripe | CTA *"Je commande mon Coffret — 269 €"* affiché même quand `!directStripeLink` | Aucun lien Stripe hors Coffret/Solo ×1 ; uniquement commande par e-mail (`contact@bloombybotanik.com`) | **Oui** | CTA Stripe strictement conditionné à `directStripeLink !== null`. |
| `src/lib/shippingUtils.ts`, `src/CartContent.tsx`, `src/components/CheckoutOptimized.tsx` | Règle livraison gratuite `>= 200 €` & grilles 2026 | Franco à `200 €` dans `CheckoutOptimized.tsx` et tarifs estimatifs non sourçables | Suppression du franco `200 €`. Liens Stripe = `7,90 €` (Mondial Relay) / `12,90 €` (Colissimo) / `21,90 €` (Express) sans poids affiché. Paniers e-mail = tarifs publics France 2026 TTC (Mondial Relay / Colissimo / Chronopost) | **Oui** | Source unique `STRIPE_SHIPPING_OPTIONS` ; grilles 2026-2027 publiées sur `https://www.laposte.fr/tous-les-tarifs/tarifs-colis-2026-2027-colissimo-chronopost` et `https://www.mondialrelay.fr/envoi-de-colis/`. |
| `public/feed/google-merchant.xml` | Flux Google Merchant | 10 fiches dont 9 sans paiement en ligne + port `0.00 EUR` sur machine/packs | Uniquement `coffret-decouverte-bloomlab` (`269.00 EUR`) et `bloomlab` (`229.00 EUR` / sale `209.00 EUR` du 03/12 au 18/12) avec `<g:price>7.90 EUR</g:price>` | **Oui** | Les 9 références sans paiement en ligne ont été retirées du flux. |
| `index.html`, `src/data/homeCoffretContent.ts`, `src/ProductDetail.tsx`, `src/MachineLanding.tsx`, `server.ts` | JSON-LD `shippingDetails` | `0.00 EUR` implicite / absent sur `index.html`, `homeCoffretContent.ts`, `MachineLanding.tsx` | `shippingRate.value = "7.90"` EUR sur `coffret-decouverte-bloomlab` et `bloomlab` + `priceValidUntil` | **Oui** | Cohérence 100 % avec le montant minimum facturé sur `buy.stripe.com`. |
| `index.html`, `src/data/homeCoffretContent.ts` | `schema.org/AggregateRating` (avis Amazon) | Présence d'`aggregateRating` (`4.3` / `7`) dans le JSON-LD `Product` | Suppression complète d'`aggregateRating` du JSON-LD (Google interdit les avis tiers externes en `AggregateRating`) | **Oui** | Règle `0.3` appliquée. |
| `src/IndexBisContent.tsx`, `src/components/AmazonSocialProof.tsx` | Affichage note client | `"Note moyenne 4,3/5 sur avis clients vérifiés"` sans mention ni lien Amazon.fr | Affichage `"4,3/5 · 7 avis sur Amazon.fr"` cliquable vers `https://www.amazon.fr/dp/B0F7GGTMNR` | **Oui** | Source vérifiable systématique. |
| `src/IndexBisContent.tsx`, `src/seo/routesMeta.ts` | Affichage prix HT & TVA côté client | Prix HT et détail `Total HT` / `TVA (20 %)` affichés aux clients (fiche offre, sous-bloc A, cartes réassort, tiroir panier, `ssrSummaryHtml`) | Suppression totale des mentions HT et du décompte TVA côté client ; affichage **TTC uniquement** | **Oui** | Règle Arbitrage 2 appliquée. |
| `src/data/homeCoffretContent.ts`, `src/StoreContent.tsx`, `src/data/productDetailsData.ts` | Champ interne `taux_tva` | Absent | Ajout `taux_tva: 20` (appareils, argiles, coffrets mixtes par défaut) ou `5.5` (plantes sèches infusion, Chondrus) avec commentaire *"À valider par l'expert-comptable"* | **Oui** | Jamais utilisé pour afficher un prix HT en boutique. |
| `src/IndexBisContent.tsx`, `src/data/homeCoffretContent.ts` | Mention `SAS GLOBSELL` hors cadre légal | `"SAS GLOBSELL (Paris)"` dans le bandeau promo haut de page et pilier produit 05 | Remplacé par `Bloom by BotaniK` dans les blocs commerciaux/promo ; conservé dans mentions légales, CGV, SAV & garantie légale | **Oui** | Règle Arbitrage 3 appliquée. |
| `src/seo/routesMeta.ts`, `src/translations.ts` | Prix solo & économie en dur | `price: '229.00'` sur `/bloomlab/`, `/produit/bloomlab/`, `/boutique/bloomlab/` ; `price_save: "Économisez 49€"` | Dynamisés via `getBloomLabSoloPrice()` (`209.00` pendant l'offre de Noël) et `regularPrice - soloPrice` (`20 €`) | **Oui** | FR / EN / DE synchronisés. |
| `src/IndexBisContent.tsx`, `src/ProductDetail.tsx`, `src/CartContent.tsx`, `src/MachineLanding.tsx`, `src/StoreContent.tsx`, `src/components/OfferSection.tsx`, `src/components/StickyCTA.tsx` | Mention Omnibus 30 jours (`>= 13 px`) | Tailles `10px`, `11px` ou `12px`, et absente sur la carte `bloomlab` de `StoreContent` et sur `StickyCTA` | Taille portée à `13px` minimum (`text-[13px]`) + ajoutée sur la carte `bloomlab` de `StoreContent` et sur `StickyCTA` | **Oui** | Conforme directive Omnibus & règle typographique unifiée. |
| `src/components/OfferSection.tsx` & `src/StoreContent.tsx` | 3 configurations à `269 €` (`Coffret Découverte`, `Kit Démarrage Autonomie Botanique`, `Pack Signature`) | 3 offres distinctes affichées au même tarif TTC de `269 €` | Décision commerciale requise pour différenciation prix / positionnement | **Non** | En attente d'arbitrage commercial (structure des 3 offres conservée en l'état). |
| `src/IndexBisContent.tsx`, `src/data/homeCoffretContent.ts` | Facilité Klarna `3 × 89,67 €` sur `269 €` | `89,67 €` (3 × 89,67 = 269,01 €) | Conservée sans modification selon règle explicite (Klarna gère l'arrondi au centime à l'encaissement) | **Non (volontaire)** | Conforme instruction utilisateur. |
| `src/_translations.ts` (lignes 710, 1828) | Garantie `"1 an"` (legacy) | `"garantie de conformité de 1 an"` / `"1-year conformity guarantee"` | `"garantie légale de conformité de 2 ans"` / `"2-year legal conformity guarantee"` | **Oui** | Fichiers non importés restants listés en section 2 ci-dessous. |
| `src/IndexBisContent.GOLDEN_MASTER.tsx` (lignes 1279–1643) | Barre sticky `"BloomLab® — 239€"` (legacy) | Prix `239 €` dans le composant archive non monté | Composant actif `StickyCTA.tsx` utilise `209 €` / `229 €` dynamiques ; archive non modifiée | **Non (archive)** | Voir section 2 ci-dessous. |

---

## 2. Inventaire des occurrences legacy (fichiers archives non importés par l'application)

Aucun fichier actif monté par `src/App.tsx` ou `src/boot.tsx` ne contient de prix à `239 €` ni de garantie légale à `1 an`. Ces mentions subsistent uniquement dans des fichiers d'archives conservés dans `src/` :

1. **Origine du tarif `"239 €"`** :
   - `src/IndexBisContent.GOLDEN_MASTER.tsx` : lignes `1279`, `1301`, `1315`, `1343`, `1346`, `1625`, `1643` (`"BloomLab® — 239€"`).
   - `src/IndexBisContent.backup.tsx` : lignes `842`, `1297`, `1399`, `1407`.
2. **Occurrences de garantie `"1 an"` / `"1-year"`** :
   - `src/_translations.ts` : lignes `710`, `1828` (**corrigées à 2 ans**).
   - `src/IndexBisContent.backup.tsx` : lignes `83`, `97`, `259`, `273`, `418`, `435`, `449` (archive).
   - `src/IndexBisContent.GOLDEN_MASTER.tsx` : lignes `120`, `1333`, `1390`, `1427`, `1649`, `1714` (archive).
   - `src/IndexBisContent.full.tsx` : lignes `134`, `718` (archive non routée).
   *(Recommandation : archiver ou supprimer `*.backup.tsx`, `*.GOLDEN_MASTER.tsx`, `IndexBisContent.full.tsx` hors `src/` lors d'un prochain nettoyage.)*
