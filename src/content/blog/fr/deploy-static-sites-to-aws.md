---
title: "J'ai appris à mon agent de code à déployer des sites statiques sur AWS en toute sécurité"
description: "Bien héberger un site statique sur AWS est un long rituel. J'en ai fait une compétence d'agent : demandez avec vos mots, dites oui, recevez un lien HTTPS."
pubDate: 2026-06-08
updatedDate: 2026-12-23
category: Projects
tags: [projects, aws, agents, skills]
glyph: "⚑"
readMins: 3
---

J'ai déployé assez de sites statiques sur AWS pour le faire les yeux fermés, et c'est justement le problème. Bucket S3 privé, blocage de l'accès public, Origin Access Control, CloudFront, politique de bucket, en-têtes de cache, routage SPA, attendre, et prier pour ne pas avoir raté une policy.

J'ai d'abord enfermé tout ça dans un CLI en Go. Puis les agents de code sont devenus bons pour exécuter des commandes, et la vraie question est devenue : pourquoi est-ce que je tape encore quoi que ce soit ? Le projet s'appelle maintenant [`site-skills`](https://github.com/youssefframy/site-skills), une petite collection de compétences (skills) pour agents.

<video controls preload="none" playsinline poster="/videos/site-skills.jpg" width="1920" height="1080" style="width:100%;height:auto;border:3px solid var(--border-color);border-radius:6px;box-shadow:var(--shadow)" aria-label="Résumé animé : la liste manuelle AWS, la demande à l'agent, le choix d'un style de portfolio, l'approbation des ressources et le badge Starstruck">
  <source src="/videos/site-skills.mp4" type="video/mp4">
</video>

*La version de 21 secondes, avec le son (en anglais).*

## Installez, puis demandez

Il faut Node.js pour installer, et l'AWS CLI pour publier.

```bash
npx skills add youssefframy/site-skills --skill portfolio-studio --skill aws-site-deploy -g
```

Ouvrez une nouvelle session de votre agent et dites ce que vous voulez : *« Build me a portfolio site. »* ou *« Deploy the site in ./dist to AWS. »* Cela fonctionne avec Claude Code, Kiro et les autres agents compatibles avec le format Agent Skills.

## aws-site-deploy : votre compte, votre oui

L'agent exécute lui-même l'AWS CLI. Aucun autre outil de déploiement à installer. Avant de créer quoi que ce soit, il demande votre profil AWS et la région, affiche l'identifiant du compte pour confirmation, liste ce qu'il va créer et attend un **oui**.

Ce que vous obtenez :

- **Un bucket S3 privé**, jamais public
- **CloudFront avec Origin Access Control**, pour que seul le CDN puisse lire le bucket
- **HTTPS**, sur une adresse `cloudfront.net` gratuite
- **Des en-têtes de cache** : les assets gardés un an, le HTML toujours revalidé
- **Le routage SPA**, si votre application en a besoin

Le lien met 5 à 15 minutes à fonctionner. Les changements suivants vont sur le même site : il renvoie les fichiers et invalide le cache au lieu d'en créer un second. Il sait aussi tout supprimer, à votre demande. Le site est dans votre compte, donc la facture aussi : en général quelques centimes par mois pour un petit site.

## portfolio-studio : quand il n'y a pas encore de site

Celui-ci vous interviewe, propose 9 styles (du néo-brutalisme au zine-magazine), construit un site statique et l'affiche sur votre machine. Sa consigne : ne jamais inventer de projets, de chiffres ni de témoignages. Quand il vous plaît, dites *« put it online »* et la compétence de déploiement prend le relais.

## Vous préférez le faire à la main ?

Le [CLI Go](https://github.com/youssefframy/site-skills/blob/HEAD/docs/go-cli.md) d'origine est toujours dans le dépôt :

```bash
git clone https://github.com/youssefframy/site-skills.git
cd site-skills
go run main.go
```

## Mon premier badge Starstruck ⭐

Le dépôt a dépassé les 16 étoiles et GitHub m'a donné le badge Starstruck. C'est un petit chiffre et j'en suis ridiculement content. Merci à toutes les personnes qui ont cliqué sur ce bouton.

![Badge GitHub Starstruck obtenu le 8 décembre pour le dépôt site-skills](/images/blog/starstruck.png)

## Venez le casser

[Le dépôt est ici](https://github.com/youssefframy/site-skills). Chaque compétence est livrée avec des prompts de test et des évaluateurs : si vous en ajoutez ou modifiez une, il y a de quoi la vérifier. Les issues et pull requests sont les bienvenues. Sans vos identifiants, évidemment.
