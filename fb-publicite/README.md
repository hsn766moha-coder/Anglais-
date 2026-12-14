# FB Publicité : maquette de démonstration (site vitrine + e-commerce)

Démo commerciale pour **FB Publicité** (Flocage · Broderie · Publicité, Béziers).
Une seule application montre deux façons de moderniser le site : un **site vitrine** et un **site e-commerce** avec le **FBP Design Studio**.
Le sélecteur noir en haut de chaque page bascule de l'un à l'autre.

> La maquette est **non indexée** (robots.txt, balise `noindex`, en-tête `X-Robots-Tag`) pour ne pas concurrencer le site actuel.
> Les paiements sont **simulés** et les prix sont des **tarifs de démonstration à valider**.

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # export statique dans ./out
npm start          # sert ./out
```

Node 20 ou plus récent (Netlify utilise Node 22).

## Où modifier quoi

| Besoin | Fichier |
| --- | --- |
| Tous les prix, remises, frais, livraison | `src/config/pricing.ts` |
| Coordonnées, horaires, réseaux, WhatsApp | `src/config/site.ts` |
| Produits (38), couleurs, tailles | `src/data/products.ts` |
| Prestations, réalisations, packs, logos fictifs | `src/data/content.ts` |
| Paiement (simulation → Stripe) | `src/lib/payments.ts` |
| Calcul de prix (unitaire, paliers, panier) | `src/lib/pricing-engine.ts` |
| Maquettes produits vectorielles et zones d'impression | `src/lib/mockups.ts` |

## Pages

- **Vitrine** : `/`, `/atelier/`, `/prestations/` (+ 7 pages services), `/realisations/`, `/professionnels/`, `/catalogue/`, `/techniques/`, `/devis/`, `/contact/`
- **Boutique** : `/boutique/`, `/boutique/produits/` (+ 38 fiches), `/boutique/studio/`, `/boutique/packs/`, `/boutique/pro/`, `/boutique/panier/`, `/boutique/commande/`, `/boutique/compte/`, `/boutique/favoris/`

## FBP Design Studio

`src/components/studio/Studio.tsx`, construit avec Konva (react-konva) :

- import réel PNG, JPG, WEBP et SVG (le SVG est nettoyé avec DOMPurify : scripts, événements et liens externes supprimés), glisser-déposer
- déplacement, redimensionnement, rotation, plusieurs logos et textes (7 polices), couleurs
- zones d'impression par produit (cœur, dos, manches, nuque…) avec largeur maximale en cm, recto/verso
- technique par élément (broderie, DTF, flocage…) avec rendu matière (fil, velours, gravure) et plis du textile par-dessus
- annuler/rétablir (Ctrl+Z, Ctrl+Maj+Z), dupliquer (Ctrl+D), flèches, Suppr
- contrôle de qualité d'image (dpi estimés selon la taille imprimée)
- tailles et quantités, prix calculé en direct, enregistrement dans le compte, téléchargement PNG, ajout au panier avec aperçu réel
- « Appliquer à d'autres produits » : la même création transposée sur polo, hoodie, casquette, mug, tote bag… et ajoutée en une fois

Les logos de démonstration (Maison Orbe, Olivette FC, Brasserie Nord, Studio Kairo, Domaine des Garrigues) sont **fictifs**.

## Données et contenus

- Coordonnées, services et photos de réalisations proviennent du site officiel, d'annuaires publics et du compte Instagram @fbpublicite (captures fournies).
- Aucun avis, client ou chiffre n'a été inventé. Les éléments à confirmer portent la mention « À valider ».
- WhatsApp est désactivé tant qu'un numéro n'est pas confirmé (`SITE.whatsapp`).

## Déploiement Netlify

`netlify.toml` est prêt : build `npm run build`, dossier publié `out`, en-têtes `noindex` et sécurité.

Voir aussi `docs/SEO-STRATEGIE.md` et `docs/TARIFS.md`.
