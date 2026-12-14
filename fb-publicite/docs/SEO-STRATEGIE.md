# Stratégie SEO : FB Publicité

> La maquette reste **non indexée** (robots.txt `Disallow: /`, balise `noindex, nofollow`, en-tête `X-Robots-Tag`).
> Ce document prépare la mise en ligne du futur site sur le domaine officiel `flocagebroderiepublicite.fr`.

## 1. Objectifs

1. Être la référence locale sur **Béziers et l'Hérault** pour la broderie, le flocage et l'impression textile.
2. Capter les demandes professionnelles (tenues d'équipe, vêtements de travail, objets publicitaires).
3. Conserver le trafic existant lors de la refonte grâce à un plan de redirections 301 complet.

## 2. Mots-clés prioritaires

| Intention | Mots-clés | Page cible |
| --- | --- | --- |
| Local, service | flocage Béziers, flocage textile Béziers | `/prestations/flocage/` |
| Local, service | broderie Béziers, broderie personnalisée Béziers, broderie logo entreprise | `/prestations/broderie/` |
| Local, service | impression DTF Hérault, impression DTF Béziers, transfert DTF | `/prestations/impression-dtf/` |
| Local, service | sérigraphie Béziers | `/prestations/serigraphie/` |
| Local, généraliste | textile personnalisé Béziers, t-shirt personnalisé Béziers, marquage textile Hérault | `/` et `/boutique/` |
| Professionnel | vêtements de travail personnalisés Béziers, tenue professionnelle brodée, polo brodé entreprise | `/prestations/vetements-professionnels/`, `/boutique/pro/` |
| Objets | objets publicitaires Béziers, goodies personnalisés, porte-clés personnalisé | `/prestations/objets-publicitaires/` |
| Imprimés | calendrier personnalisé entreprise, calendriers imprimés Béziers | `/prestations/calendriers-imprimes/` |
| Associations | maillot club personnalisé, t-shirt association, tenues comité des fêtes | `/professionnels/`, `/boutique/packs/` |
| Transactionnel | personnaliser t-shirt en ligne, créer son sweat avec logo, casquette brodée logo | fiches produits, `/boutique/studio/` |

Longue traîne : « broderie casquette Béziers », « tablier brodé restaurant », « tee-shirt féria personnalisé », « porte-clés PVC 2D personnalisé ».

## 3. Architecture des URL

- URL courtes, en français, sans `index.php` : `/prestations/broderie/`, `/boutique/produits/polo-classique/`.
- Une page par prestation, une page par produit, une page catégorie (`/boutique/produits/?c=` à transformer en `/boutique/t-shirts-polos-sweats/` en production).
- Slash final systématique (`trailingSlash: true`), URL canonique déclarée sur chaque page.

## 4. Métadonnées

Déjà en place dans la démo :
- `title` et `description` uniques par page (gabarit `%s | FB Publicité Béziers`), balises `canonical`.
- Open Graph (titre, description, image), langue `fr`.
- Données structurées JSON-LD : `LocalBusiness` (adresse, téléphone, horaires, zone desservie, services), `BreadcrumbList`, `Product` + `Offer` sur les fiches.
- `sitemap.xml` généré automatiquement (`src/app/sitemap.ts`), à pointer sur le domaine final.

À faire à la mise en ligne :
- Remplacer `SITE.demoUrl` par le domaine officiel, retirer `noindex` (layout, `netlify.toml`, `public/robots.txt`).
- Ajouter `aggregateRating` **uniquement** avec de vrais avis clients vérifiables (ex. avis Google).
- Valider les horaires et le téléphone principal (deux numéros publics coexistent : 04 80 94 88 70 et 04 80 94 88 71).

## 5. SEO local

- Fiche **Google Business Profile** : catégories « Brodeur », « Imprimeur textile », photos d'atelier récentes, publications des réalisations Instagram.
- Cohérence NAP (nom, adresse, téléphone) sur l'ensemble des annuaires.
- Page « L'atelier » avec carte, accès et photos réelles.
- Contenu de réalisations régulier (féria, clubs, commerces locaux) : chaque réalisation peut devenir une page avec texte descriptif.

## 6. Pages « villes » de l'ancien site

L'ancien site contient des pages géographiques éloignées de Béziers (Grenoble, Clermont-Ferrand, Nice, Montpellier, Rennes, Annecy, Valence). Elles relèvent de la « doorway page » et apportent peu de valeur.
Recommandation : les rediriger en 301 vers la page la plus pertinente (accueil ou prestation), et ne conserver qu'une page dédiée à **Montpellier / Hérault** si l'atelier y livre réellement, avec un contenu réel (livraison, délais, réalisations).

## 7. Plan de redirections 301

Les URL ci-dessous ont été relevées sur l'ancien site WordPress. **À compléter par un crawl complet** (Screaming Frog, Google Search Console > Pages) avant la bascule.

| Ancienne URL | Nouvelle URL |
| --- | --- |
| `/index.php/` | `/` |
| `/index.php/nos-objets-publicitaires/` | `/prestations/objets-publicitaires/` |
| `/index.php/villes/flocage-broderie-textile-a-grenoble/` | `/` |
| `/index.php/villes/flocage-broderie-textile-a-clermont-ferrand/` | `/` |
| `/index.php/villes/flocage-broderie-textile-a-nice/` | `/` |
| `/index.php/villes/flocage-broderie-textile-a-montpellier/` | `/` |
| `/index.php/villes/flocage-broderie-textile-a-rennes/` | `/` |
| `/index.php/villes/flocage-broderie-textile-a-annecy/` | `/` |
| `/index.php/villes/flocage-broderie-textile-a-valence/` | `/` |
| `/index.php/contact/` *(à vérifier)* | `/contact/` |
| `/index.php/*` (toute autre page) | `/` (puis affiner au cas par cas) |

Fichier `_redirects` Netlify prêt à copier dans `public/` au moment de la mise en ligne :

```
/index.php                       /                                   301
/index.php/                      /                                   301
/index.php/nos-objets-publicitaires/   /prestations/objets-publicitaires/   301
/index.php/villes/*              /                                   301
/index.php/contact/              /contact/                           301
/index.php/*                     /                                   301
```

## 8. Performance et technique

- Export statique (Next.js), pages HTML pré-générées, JavaScript du studio chargé uniquement sur `/boutique/studio/`.
- Images en WebP, chargement différé hors écran, maquettes produits en SVG (très légères).
- Accessibilité : contrastes, focus visible, libellés de formulaire, navigation clavier, `prefers-reduced-motion` respecté.
- Suivi post-lancement : Search Console (couverture, requêtes), positions sur les mots-clés du tableau 2, taux de conversion devis.
