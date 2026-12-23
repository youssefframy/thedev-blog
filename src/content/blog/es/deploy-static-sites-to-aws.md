---
title: "Enseñé a mi agente de código a desplegar sitios estáticos en AWS de forma segura"
description: "Alojar bien un sitio estático en AWS es un ritual largo. Lo convertí en una skill de agente: pídelo con tus palabras, di que sí y recibe un enlace HTTPS."
pubDate: 2026-06-08
updatedDate: 2026-12-23
category: Projects
tags: [projects, aws, agents, skills]
glyph: "⚑"
readMins: 3
---

He desplegado tantos sitios estáticos en AWS que puedo hacerlo con los ojos cerrados, y ese es justo el problema. Bucket S3 privado, bloquear el acceso público, Origin Access Control, CloudFront, política del bucket, cabeceras de caché, rutas SPA, esperar y rezar para no haberme equivocado en una policy.

Primero metí todo eso en un CLI en Go. Luego los agentes de código se volvieron buenos ejecutando comandos, y la pregunta pasó a ser: ¿por qué sigo escribiendo algo? El proyecto ahora es [`site-skills`](https://github.com/youssefframy/site-skills), una pequeña colección de skills para agentes.

<video controls preload="none" playsinline poster="/videos/site-skills.jpg" width="1920" height="1080" style="width:100%;height:auto;border:3px solid var(--border-color);border-radius:6px;box-shadow:var(--shadow)" aria-label="Resumen animado: la lista manual de AWS, pedirle al agente que despliegue, elegir un estilo de portfolio, aprobar los recursos y la insignia Starstruck">
  <source src="/videos/site-skills.mp4" type="video/mp4">
</video>

*La versión de 21 segundos, con sonido (en inglés).*

## Instálalo y pídelo

Necesitas Node.js para instalar y la AWS CLI para publicar.

```bash
npx skills add youssefframy/site-skills --skill portfolio-studio --skill aws-site-deploy -g
```

Abre una sesión nueva de tu agente y di lo que quieres: *«Build me a portfolio site.»* o *«Deploy the site in ./dist to AWS.»* Funciona con Claude Code, Kiro y otros agentes compatibles con el formato Agent Skills.

## aws-site-deploy: tu cuenta, tu sí

El agente ejecuta la AWS CLI por sí mismo. No hay otra herramienta de despliegue que instalar. Antes de crear nada, pide tu perfil de AWS y la región, muestra el ID de la cuenta para que lo confirmes, enumera lo que va a crear y espera un **sí**.

Lo que obtienes:

- **Un bucket S3 privado**, nunca público
- **CloudFront con Origin Access Control**, para que solo la CDN pueda leer el bucket
- **HTTPS**, en una dirección `cloudfront.net` gratuita
- **Cabeceras de caché**: los assets se guardan un año y el HTML siempre se revalida
- **Rutas SPA**, si tu aplicación las necesita

El enlace tarda de 5 a 15 minutos en estar activo. Los cambios posteriores van al mismo sitio: vuelve a subir los archivos e invalida la caché en lugar de crear otro. También puede borrarlo todo, si se lo pides. El sitio está en tu cuenta, así que la factura también: normalmente unos céntimos al mes para un sitio pequeño.

## portfolio-studio: para cuando aún no hay sitio

Esta te entrevista, te ofrece 9 estilos (de neo-brutalismo a zine-magazine), construye un sitio estático y lo previsualiza en tu máquina. Tiene la instrucción de no inventar nunca proyectos, cifras ni testimonios. Cuando te guste, di *«put it online»* y la skill de despliegue toma el relevo.

## ¿Prefieres hacerlo a mano?

El [CLI en Go](https://github.com/youssefframy/site-skills/blob/HEAD/docs/go-cli.md) original sigue en el repositorio:

```bash
git clone https://github.com/youssefframy/site-skills.git
cd site-skills
go run main.go
```

## Conseguí mi primer Starstruck ⭐

El repositorio pasó de las 16 estrellas y GitHub me dio la insignia Starstruck. Es un número pequeño y estoy ridículamente contento. Gracias a todas las personas que pulsaron ese botón.

![Logro Starstruck de GitHub desbloqueado el 8 de diciembre por el repositorio site-skills](/images/blog/starstruck.png)

## Ven a romperlo

[El repositorio está aquí](https://github.com/youssefframy/site-skills). Cada skill incluye prompts de prueba y evaluadores, así que si añades o cambias una, hay con qué comprobarla. Las issues y pull requests son bienvenidas. Sin tus credenciales, obviamente.
