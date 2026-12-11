# Turbo Transport

Site vitrine one page pour Turbo Transport, transporteur de marchandises au Bénin (site de démonstration, test technique).

## Installation

Prérequis : Node.js 22.23 ou plus, pnpm.

```sh
pnpm install
pnpm dev      # serveur local sur http://localhost:4321
pnpm test     # tests Vitest
pnpm build    # vérification des types puis build statique dans dist/
```

## Stack

Astro (sortie statique) en TypeScript strict, Tailwind CSS 4, Three.js (import dynamique), Vitest, polices @fontsource. Hébergement Vercel relié à GitHub.
