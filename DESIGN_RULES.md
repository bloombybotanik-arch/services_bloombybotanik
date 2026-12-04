# BLOOM BY BOTANIK — RÈGLES DE DESIGN & ACCESSIBILITÉ (`P0.2` / `P0.3`)

Document de référence unique du système graphique de `bloombybotanik.com`.  
Implémenté techniquement dans `/src/styles/design-tokens.css`, `/src/styles/typography.css` et `/src/index.css`.

---

## 1. Palette Officielle & Tokens CSS (`src/styles/design-tokens.css`)

### Surfaces & Fonds
| Token | Hex | Usage |
| --- | --- | --- |
| `--creme` | `#F9F6F0` | Fond principal des pages |
| `--creme-douce` | `#FAF7F2` | Fond secondaire des sections |
| `--creme-carte` | `#F5F0E6` | Fond des cartes douces et encadrés éditoriaux |
| `--ivoire-clair` | `#F5F1EB` | Texte principal sur fonds verts sombres (`#1B3022`, `#1E2E25`) |
| `--blanc` | `#FFFFFF` | Cartes produits et texte fort sur fond sombre |
| `--bordure-douce` | `#E7DFD3` | Bordures subtiles des cartes et tableaux |

### Verts Structurels
| Token | Hex | Usage |
| --- | --- | --- |
| `--vert-header` / `--vert-fonce` | `#1E2E25` | Texte principal sur clair & couleur de texte obligatoire sur orange |
| `--vert-foret` | `#1B3022` | Fond des cartes et blocs sombres (offre, preuves, footer) |
| `--vert-profond` | `#0F261E` | Fond header navigation & boutons secondaires sombres |
| `--vert-moyen` | `#4A5D4A` | Sous-titres, labels et texte sur `--orange-brume` (`#F5E6D8`) |
| `--vert-sauve` | `#5C6E5C` | Texte secondaire accessible sur crème (`4.86:1`) |
| `--vert-clair-menthe` | `#B8C4B8` | Texte secondaire sur fonds sombres (`7.89:1` sur `#1E2E25`) |

### Échelle Orange (Actions & Accents)
| Token | Hex | Usage |
| --- | --- | --- |
| `--orange-energie` | `#E8772E` | Fond exclusif des CTA primaires (ajout panier, commande directe, validation) |
| `--orange-energie-hover` | `#EE8A48` | État `:hover` des CTA primaires |
| `--orange-chaleur` | `#D4956A` | Badges chauds et bordures d'accentuation |
| `--orange-brume` | `#F5E6D8` | Fond doux des callouts et badges *"Solution clé en main"* |

### Neutres & Or Botanique
| Token | Hex | Usage |
| --- | --- | --- |
| `--sable-or` | `#C8AB8A` | Accent éditorial sur fond sombre (`#1B3022` : `6.46:1`) — décoratif uniquement sur fond clair |
| `--gris-neutre` | `#6B6B6B` | Texte tertiaire accessible sur crème (`4.74:1`) |

---

## 2. Règle Impérative sur les Fonds Orange

> **RÈGLE ABSOLUE** : **JAMAIS** de texte blanc (`#FFFFFF`) sur `#E8772E`, `#EE8A48`, `#D4956A` ou `#C8AB8A`.  
> Utiliser **SYSTÉMATIQUEMENT** `--vert-header` (`#1E2E25`) pour tout texte ou icône posé sur ces surfaces.

### CTA Primaires
- **Repos** : fond `--orange-energie` (`#E8772E`), texte `--vert-header` (`#1E2E25`), `font-weight: 800`, hauteur minimale `48px` (`4.83:1` WCAG AA).
- **Survol (`:hover`)** : fond `--orange-energie-hover` (`#EE8A48`), texte `--vert-header` (`#1E2E25`) (`5.68:1` WCAG AA).
- **Interdits absolus** : `#D97706`, `#B45309`, `#D4651F`, `#d16521`, `#d36823` (supprimés de tous les composants actifs).

### Badges & Encarts
- Badge sur fond chaud : fond `--orange-chaleur` (`#D4956A`) + texte `#1E2E25` (`5.64:1`).
- Badge doux : fond `--orange-brume` (`#F5E6D8`) + texte `--vert-moyen` (`#4A5D4A`) (`5.82:1`).
- **Interdit** : texte `#D4956A` sur fond `#F5E6D8` (`2.07:1` — échoue WCAG).

---

## 3. Règles Typographiques & Accessibilité Mobile

| Catégorie | Taille minimale | Implémentation |
| --- | --- | --- |
| Corps de texte mobile & desktop | **`16 px`** (`1rem`) | `body { font-size: var(--text-body-mobile-min); }` |
| Champs de saisie (`input`, `select`, `textarea`) | **`16 px`** (`1rem`) | Empêche le zoom automatique iOS Safari |
| Mentions légales, prix, mention Omnibus 30 jours | **`13 px`** (`0.8125rem`) | Classes `.omnibus-notice`, `[data-omnibus]`, `.legal-notice`, `.price`, `text-[13px]` |
| Badges & étiquettes en capitales | **`12 px`** (`0.75rem`) | `font-size: max(0.75rem, 12px)` |

---

## 4. Règle d'Affichage Tarifaire & Preuve Sociale

1. **TTC uniquement côté client** : aucune mention *HT* ni ligne de ventilation *TVA* côté boutique, fiche produit, tiroir panier ou récapitulatif de commande. Le champ `taux_tva` (`20` ou `5.5`) reste strictement interne au catalogue (`// À valider par l'expert-comptable`).
2. **Note client Amazon.fr** : afficher obligatoirement `« 4,3/5 · 7 avis sur Amazon.fr »` avec lien vers `https://www.amazon.fr/dp/B0F7GGTMNR`. Aucune balise `schema.org/AggregateRating` sur les pages produits.
3. **Livraison & Paiement Stripe** : seuls `[coffret-decouverte-bloomlab ×1]` (`269 €`) et `[bloomlab | bloomlab-solo ×1]` (`209 €` Offre de Noël / `229 €` hors promo) redirigent vers `buy.stripe.com`, où la livraison est facturée (`7,90 €` Mondial Relay / `12,90 €` Colissimo / `21,90 €` Express). Tous les autres paniers passent exclusivement par commande e-mail (`contact@bloombybotanik.com`).
