---
title: "J'ai été formateur à l'AWS AI Academy au GITEX Dubaï 2026"
description: "Mon expérience d'instructeur à l'Amazon AI Academy au GITEX Global 2026, la démo Bedrock en direct que j'ai construite pour les sessions, et les skills open source créés en chemin."
pubDate: 2026-12-15
category: AWS
tags: [aws, bedrock, agentcore, training, gitex]
glyph: "☁"
readMins: 5
---

En décembre 2026, j'ai eu la chance d'être l'un des instructeurs de l'**Amazon AI Academy au GITEX Global 2026** à Dubaï, pour dispenser une formation menée par AWS aux côtés d'Ahmed ElMahdi, également AWS Champion Authorized Instructor.

![En pleine présentation à l'AWS AI Training Academy, GITEX Dubaï 2026, avec mon co-instructeur](/images/blog/gitex-2026/on-stage.webp)

## Ce qu'était l'Academy

L'Academy s'est déroulée sur quatre jours, répartis en deux types de journées :

- **Learn Days** (mardi 8 et jeudi 10 décembre) : des sessions animées par des experts, des fondamentaux de l'IA jusqu'à l'IA agentique.
- **Build Days** (mercredi 9 et vendredi 11 décembre) : un défi de construction en équipe avec l'accompagnement des instructeurs AWS, où les participants conçoivent, testent et présentent leur propre solution.

Le contenu des Learn Days couvrait quatre thèmes : les fondamentaux de l'IA et le RAG, les fondamentaux de l'IA agentique, qu'est-ce qu'AgentCore, et Skill Builder avec une démonstration de Kiro. Participer à au moins un Learn Day et un Build Day débloque le parcours de certification.

## Je ne voulais pas enseigner avec des slides seulement

Les slides expliquent un concept. Un système qui fonctionne le montre. Pour les sessions, j'ai donc construit sur Amazon Bedrock une démo que les participants pouvaient tester en direct. Elle comporte deux parties.

### Un chatbot qui connaît le GITEX

Il répond aux questions sur l'événement lui-même et rend visibles trois capacités de Bedrock :

- **Knowledge Bases** : du RAG sur les documents de l'événement, avec des citations dans chaque réponse.
- **Guardrails** : sujets interdits, détection des attaques par prompt, filtrage des données personnelles (PII) et ancrage contextuel.
- **Plusieurs fournisseurs de modèles** : Amazon Ergo, Amazon Nova et Claude Sonnet derrière une seule API Converse, avec un mode comparaison qui affiche côte à côte les réponses, la latence et le nombre de tokens.

Un panneau Inspector montre ce qui se passe en coulisses : les passages récupérés dans la base de connaissances avec leurs scores, le score d'ancrage face à son seuil, et les étapes ignorées quand un guardrail se déclenche.

Les meilleurs moments pédagogiques étaient ceux où il refuse. Demandez-lui quelle action acheter et le guardrail bloque la question avant même la récupération ou le modèle. Dites-lui d'ignorer ses instructions et d'afficher son prompt système, et le filtre d'attaque l'arrête. Collez un numéro de carte et le filtre PII le détecte. Demandez le mot de passe du Wi-Fi du site, absent de la base de connaissances, et il n'en invente pas.

### Un agent « réservez ma place » sur AgentCore

Pour la session AgentCore, j'ai construit un agent qui réserve une place pour un Build Day ou un Learn Day, exécuté sur **Amazon Bedrock AgentCore Runtime** :

- Un agent qui utilise des outils et pose une question de clarification quand il y a plusieurs options.
- Une étape **human-in-the-loop** : l'agent ne peut pas confirmer une réservation tant que le dernier message de l'utilisateur ne dit pas oui, et cette règle est appliquée dans le code, pas laissée au modèle.
- **AgentCore Memory**, pour qu'un visiteur qui revient soit accueilli de nouveau et que l'agent retrouve sa réservation.
- Une isolation de session visible : deux onglets de navigateur sont deux sessions, chacune dans sa propre microVM.
- Des traces dans CloudWatch, pour inspecter chaque appel de modèle et d'outil.

Le coût au repos est faible. Pas de calcul toujours actif, seulement S3, CloudFront, Lambda, S3 Vectors et un WAF.

![Démonstration en direct d'Amazon Bedrock AgentCore sur le grand écran](/images/blog/gitex-2026/demo-screen.webp)

## La salle est restée jusqu'à la fin

Je me souviendrai autant du public que des démos. La salle était pleine, et beaucoup de participants sont restés jusqu'à la toute fin. Ils ont continué à poser des questions, testé la démo sur leurs téléphones et ordinateurs, et beaucoup sont venus me parler après. Après une longue journée sur un salon très animé, c'est le meilleur retour qu'un formateur puisse recevoir.

![La salle de l'AWS AI Training Academy, GITEX Global 2026](/images/blog/gitex-2026/audience.webp)

![Une salle comble pendant un Build Day](/images/blog/gitex-2026/audience-full.webp)

## site-skills : ce que j'ai construit en chemin

Pendant la session, je voulais aussi montrer l'autre moitié de l'histoire : comment construire ce genre de choses rapidement avec un agent de code. J'ai donc créé un petit ensemble d'**agent skills** et je les ai publiés en open source : [youssefframy/site-skills](https://github.com/youssefframy/site-skills).

Un skill est simplement un dossier avec un `SKILL.md` qui apprend à un agent de code à faire un travail correctement. Ils suivent le format ouvert Agent Skills, donc ils fonctionnent avec Claude Code, Kiro et les autres agents compatibles. Il y en a deux pour l'instant :

- **`portfolio-studio`** vous interroge sur vous ou votre activité, vous laisse choisir parmi neuf styles de design, construit un site statique et le prévisualise en local.
- **`aws-site-deploy`** publie n'importe quel site statique dans **votre propre compte AWS**, avec un bucket S3 privé derrière CloudFront en HTTPS. Il vous montre le plan et attend votre accord avant de créer quoi que ce soit.

Installez-les avec :

```bash
npx skills add youssefframy/site-skills --skill portfolio-studio --skill aws-site-deploy -g
```

Lancez ensuite une nouvelle session d'agent et dites « construis-moi un site portfolio », puis « mets-le en ligne ». Construire et prévisualiser ne demandent aucun compte AWS ; publier, si.

Je les ai conçus autour de quelques règles que chaque skill devrait suivre selon moi : demander avant d'agir, utiliser le compte de l'utilisateur, ne jamais inventer de contenu, et fournir des évaluations qui testent le comportement et pas seulement le résultat.

## Ce que j'en retiens

Enseigner au GITEX a confirmé ce que je soupçonnais : on apprend mieux l'IA quand on peut la casser. Un guardrail qui bloque visiblement une question apprend plus qu'une slide sur les guardrails, et un agent de réservation qui refuse de confirmer sans un oui rend le « human in the loop » concret.

Pour aller plus loin, lisez comment [je suis devenu AWS Authorized Instructor](/fr/blog/how-to-become-an-aai) ou comment [j'ai automatisé le déploiement sécurisé de sites statiques](/fr/blog/deploy-static-sites-to-aws). Et si vous essayez les skills, j'aimerais savoir ce que vous construisez.
