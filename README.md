# Turbo Transport

Site vitrine one page pour Turbo Transport, transporteur de marchandises au Bénin (site de démonstration, test technique). L'entreprise et ses coordonnées sont fictives.

## Installation

Prérequis : Node.js 22.23 ou plus, pnpm.

```sh
pnpm install
pnpm dev      # serveur local sur http://localhost:4321/Technical-Test/
pnpm test     # tests Vitest
pnpm build    # vérification des types (astro check) puis build statique dans dist/
pnpm preview  # sert le build localement
```

## Choix techniques

- **Astro, sortie statique, TypeScript strict** : HTML pré-rendu, bon pour le SEO, JavaScript limité aux îlots utiles (menu, simulateur, formulaire, scène 3D).
- **Tailwind CSS 4** : couleurs et polices en tokens dans `src/styles/global.css` (`@theme`).
- **Données séparées du rendu** : textes dans `src/data/content.ts`, villes dans `src/data/cities.ts`, tarifs dans `src/data/pricing.ts`, coordonnées dans `src/data/site.ts`.
- **Calcul en fonctions pures** (`src/lib`) : `quote.ts` (distance, véhicule, devis), `contact.ts` (validation, message et lien `mailto:`), `format.ts`, `url.ts`. Elles renvoient des codes d'erreur, les messages vivent dans `content.ts`. Tout est couvert par Vitest.
- **Scripts DOM** (`src/scripts`) : simples modules TypeScript, rendu dynamique par `textContent`/`createElement` uniquement (pas d'`innerHTML`).
- **Three.js en import dynamique** : l'illustration SVG `hero-fallback.svg` est affichée d'abord (image LCP). Après l'événement `load` puis `requestIdleCallback`, `truck-scene.ts` est chargé dans son propre chunk ; le canvas remplace l'image une fois la première image rendue, dans un cadre de même ratio (pas de décalage de mise en page). Pixel ratio limité à 2, pause hors écran et onglet masqué. Avec `prefers-reduced-motion` ou sans WebGL, l'image fixe reste.
- **Formulaire de contact sans backend** : après validation côté client, le bouton ouvre la messagerie avec un email pré-rempli (`mailto:`). Rien n'est envoyé automatiquement.
- **Icônes** : quelques tracés Lucide intégrés dans `src/components/ui/Icon.astro`, sans dépendance supplémentaire.

## Formule du simulateur

```
distance  = haversine(départ, arrivée) x 1,25, arrondie au multiple de 5 km
véhicule  = le plus petit dont la charge max couvre le poids
transport = prise en charge + distance x tarif au km
nature    = arrondi(transport x coef. nature)        (générale 1, fragile 1,15, frigorifique 1,30)
express   = arrondi(nature x coef. express)          (express 1,25, standard 1)
total     = arrondi au 500 supérieur(express + frais de frontière)
```

Frais de frontière : 35 000 FCFA si l'une des deux villes est hors du Bénin. Chaque étape est arrondie à l'entier pour que la somme des lignes affichées (prise en charge, distance, majorations, frontière, arrondi) soit exactement égale au total.

Exemple : Cotonou vers Parakou, 2 000 kg, marchandise générale, standard.

- Haversine 331,06 km x 1,25 = 413,8 km, soit **415 km**.
- 2 000 kg : **Camion 5 t** (25 000 FCFA de prise en charge, 600 FCFA/km).
- Transport = 25 000 + 415 x 600 = 274 000 FCFA.
- Coefficients 1 et 1, pas de frontière, déjà multiple de 500 : **274 000 FCFA**.

Même trajet en express : 274 000 x 1,25 = 342 500 FCFA. Cotonou vers Lomé (170 km) : 25 000 + 102 000 + 35 000 = 162 000 FCFA.

Erreurs gérées : villes identiques ou absentes, poids vide, nul ou négatif, poids supérieur à 30 000 kg (renvoi vers le devis), trajet entre deux villes hors Bénin.

## Limites

- Distance à vol d'oiseau multipliée par 1,25 : approximation, pas un itinéraire routier réel.
- Prix indicatifs, hors taxes, sans péage, ni attente en douane, ni retour à vide.
- Le formulaire dépend de la messagerie installée sur l'appareil du visiteur (`mailto:`) ; l'adresse est affichée en clair en solution de repli.
- Le chunk Three.js pèse environ 130 Ko compressé ; il est chargé après la page et n'est pas téléchargé avec `prefers-reduced-motion`.

## Images

Seules des illustrations SVG originales sont utilisées (scène du hero en repli, silhouettes des véhicules, logo, favicon), ainsi que `public/og.jpg`, générée à partir d'un SVG original. Aucune photo externe. Icônes : [Lucide](https://lucide.dev) (licence ISC).

## Déploiement

GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`).

1. Dans le dépôt GitHub : Settings > Pages > Source : **GitHub Actions**.
2. Chaque push sur `main` construit le site et le publie sur https://valencesama47.github.io/Technical-Test/.

Le site est servi sous le sous-chemin `/Technical-Test` : `astro.config.mjs` définit `site` et `base` (surchargeables par les variables `SITE_URL` et `BASE_PATH`), et les URL vers `public/` passent par `withBase()` (`src/lib/url.ts`).
