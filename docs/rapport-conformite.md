# Rapport de Conformité P0 — Accessibilité WCAG 2.1, Prix & Design System

Date : 2026-12-04  
Périmètre : `bloombybotanik.com` (SPA React + Vite + TypeScript + Tailwind CSS)  
Statut global : **Conforme P0.1 / P0.2 / P0.3** (vérification statique, tests unitaires et build complet)

---

## 1. Matrice des Contrastes WCAG 2.1 Vérifiés

### Combinaisons Validées (Conformes AA / AAA)
| Texte | Fond | Ratio | Verdict WCAG 2.1 | Emplacement principal |
| --- | --- | --- | --- | --- |
| `#FFFFFF` | `#1E2E25` | **14.26:1** | **AAA** (≥ 7:1) | Header, bannières sombres, footer |
| `#F5F1EB` | `#1B3022` | **12.51:1** | **AAA** (≥ 7:1) | Cartes sombres, fiches offre & preuve |
| `#B8C4B8` | `#1E2E25` | **7.89:1** | **AAA** (≥ 7:1) | Sous-titres & labels secondaires sur sombre |
| `#C8AB8A` | `#1B3022` | **6.46:1** | **AA+** (≥ 4.5:1) | Accents éditoriaux sur cartes sombres |
| `#4A5D4A` | `#F9F6F0` | **6.31:1** | **AA+** (≥ 4.5:1) | Sous-titres & labels sur crème |
| `#4A5D4A` | `#F5E6D8` | **5.82:1** | **AA+** (≥ 4.5:1) | Callouts & badge *"Solution clé en main"* |
| `#1E2E25` | `#EE8A48` | **5.68:1** | **AA** (≥ 4.5:1) | CTA primaire au survol (`:hover`) |
| `#1E2E25` | `#D4956A` | **5.64:1** | **AA** (≥ 4.5:1) | Badges sur fond orange chaleur |
| `#5C6E5C` | `#F9F6F0` | **4.86:1** | **AA** (≥ 4.5:1) | Texte secondaire accessible sur crème |
| `#1E2E25` | `#E8772E` | **4.83:1** | **AA** (≥ 4.5:1) | **CTA primaire au repos** |
| `#6B6B6B` | `#F9F6F0` | **4.74:1** | **AA** (≥ 4.5:1) | Texte tertiaire accessible sur crème |

### Combinaisons Interdites & Éliminées
| Texte | Fond | Ratio | Statut | Action effectuée |
| --- | --- | --- | --- | --- |
| `#FFFFFF` | `#E8772E` | ~2.96:1 | **ÉCHEC AA** | Remplacé par `#1E2E25` sur `#E8772E` (`4.83:1`) dans toute la codebase active |
| `#FFFFFF` | `#C8AB8A` (`bg-botanik-orange`) | ~2.15:1 | **ÉCHEC AA** | Remplacé par `#1E2E25` sur `#E8772E` / `#EE8A48` |
| `#1E2E25` | `#D97706` / `#B45309` | 4.48:1 | **ÉCHEC AA** | **0 occurrence active** restante dans `src/` |
| `#1E2E25` | `#C07D52` / `#D4651F` | 4.28:1 | **ÉCHEC AA** | Remplacés par `#E8772E` / `#EE8A48` |
| `#D4956A` | `#F5E6D8` | 2.07:1 | **ÉCHEC AA** | Texte corrigé en `#4A5D4A` (`5.82:1`) |
| `#7A8E7A` | `#F9F6F0` | 3.12:1 | **ÉCHEC AA** | Remplacé par `#5C6E5C` (`4.86:1`) |
| `#A8B5A0` / `#A8B8A0` | `#F9F6F0` | 1.91:1 | **ÉCHEC AA** | Remplacé par `#4A5D4A` / `#5C6E5C` |

---

## 2. Synthèse des Corrections Appliquées (`P0.1` + `P0.2` + `P0.3`)

1. **Système de design unifié** : création de `/src/styles/design-tokens.css` et `/src/styles/typography.css` (importés dans `src/boot.tsx`), harmonisation de `/src/index.css` et création de `/DESIGN_RULES.md`.
2. **Élimination complète du blanc sur orange et des teintes non conformes** :
   - `0` occurrence active de `#D97706`, `#B45309`, `#D4651F`, `#d16521`, `#d36823` dans `src/`.
   - Tous les CTA primaires (`StickyCTA`, `OfferSection`, `IndexBisContent`, `ProductDetail`, `CartContent`, `CartDrawer`, `StoreContent`, `MachineLanding`, `CheckoutFlow`, `BlogContent`, `AccountContent`, `ActivationPage`, pages Académie & piliers) utilisent `#E8772E` + texte `#1E2E25` et `#EE8A48` au survol.
3. **Typographie mobile & Omnibus** :
   - Corps mobile et champs `input` / `select` / `textarea` verrouillés à `16px` minimum (suppression du zoom auto iOS Safari, y compris champ newsletter du footer).
   - Mentions Omnibus 30 jours (`« Prix le plus bas 30 j : 229 € »`) portées à `13px` minimum (`text-[13px]`) et ajoutées sur `StickyCTA` ainsi que la carte `BloomLab® Solo` de la boutique.
4. **Conformité commerciale, TVA & Google Merchant (`P0.1`)** :
   - Routage Stripe strict (`coffret-decouverte-bloomlab ×1` et `bloomlab / bloomlab-solo ×1` uniquement).
   - Suppression du franco à `200 €` ; source unique `STRIPE_SHIPPING_OPTIONS` (`7,90 €` / `12,90 €` / `21,90 €`) et grilles France 2026 TTC par poids pour les commandes e-mail.
   - Suppression de tous les affichages *HT* et *TVA* côté client ; ajout interne de `taux_tva` (`20` / `5.5`).
   - Flux `public/feed/google-merchant.xml` réduit aux 2 fiches éligibles au paiement Stripe avec `7.90 EUR` de frais de port.
   - Retrait d'`AggregateRating` des JSON-LD et affichage uniforme `« 4,3/5 · 7 avis sur Amazon.fr »` lié à `https://www.amazon.fr/dp/B0F7GGTMNR`.

---

## 3. Limites de Vérification Locale (Environnement Conteneur)

- **Captures d'écran headless (`390×844` / `360px`) non générées** : aucun binaire Chromium, Playwright ou Puppeteer n'est installé dans ce conteneur Linux (Node.js uniquement). Les vérifications ont été réalisées par inspection statique complète, tests unitaires automatisés (`tests/paymentAndShipping.test.ts`), compilation TypeScript/Vite (`npm run build`) et linter (`npm run lint`).
- **Action recommandée au déploiement** : exécuter un contrôle visuel sur émulateur mobile (`390×844` et `360px` sans défilement horizontal) après mise en ligne de la préproduction.
