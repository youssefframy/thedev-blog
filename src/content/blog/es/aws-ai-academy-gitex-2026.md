---
title: "Fui instructor en la AWS AI Academy en GITEX Dubái 2026"
description: "Cómo fue ser instructor en la Amazon AI Academy en GITEX Global 2026, la demo en vivo de Bedrock que construí para las sesiones y los skills de código abierto que creé en el camino."
pubDate: 2026-12-15
category: AWS
tags: [aws, bedrock, agentcore, training, gitex]
glyph: "☁"
readMins: 5
---

En diciembre de 2026 tuve la oportunidad de ser uno de los instructores de la **Amazon AI Academy en GITEX Global 2026** en Dubái, impartiendo formación liderada por AWS junto a Ahmed ElMahdi, también AWS Champion Authorized Instructor.

![Presentando en la AWS AI Training Academy, GITEX Dubái 2026, con mi coinstructor](/images/blog/gitex-2026/on-stage.webp)

## Qué fue la Academy

La Academy duró cuatro días, divididos en dos tipos de jornada:

- **Learn Days** (martes 8 y jueves 10 de diciembre): sesiones dirigidas por expertos, desde los fundamentos de la IA hasta la IA agéntica.
- **Build Days** (miércoles 9 y viernes 11 de diciembre): un reto de construcción por equipos con apoyo guiado de los instructores de AWS, donde los asistentes construyen, prueban y presentan su propia solución.

El contenido de los Learn Days cubría cuatro temas: fundamentos de IA y RAG, fundamentos de IA agéntica, qué es AgentCore, y Skill Builder con un recorrido por Kiro. Asistir al menos a un Learn Day y a un Build Day desbloquea la ruta de certificación.

## No quería enseñar solo con diapositivas

Las diapositivas explican un concepto. Un sistema que funciona lo demuestra. Así que para las sesiones construí sobre Amazon Bedrock una demo que los asistentes podían probar en vivo. Tiene dos partes.

### Un chatbot que conoce GITEX

Responde preguntas sobre el propio evento y hace visibles tres capacidades de Bedrock:

- **Knowledge Bases**: RAG sobre los documentos del evento, con citas en cada respuesta.
- **Guardrails**: temas denegados, detección de ataques de prompt, filtrado de datos personales (PII) y fundamentación contextual.
- **Varios proveedores de modelos**: Amazon Ergo, Amazon Nova y Claude Sonnet detrás de una sola API Converse, con un modo de comparación que muestra lado a lado respuestas, latencia y número de tokens.

Un panel Inspector muestra lo que ocurre por dentro: los fragmentos recuperados de la base de conocimiento con sus puntuaciones, la puntuación de fundamentación frente a su umbral y qué pasos se omitieron cuando saltó un guardrail.

Los mejores momentos didácticos eran aquellos en los que se niega. Pregúntale qué acción comprar y el guardrail bloquea la pregunta antes de que se ejecute la recuperación o el modelo. Dile que ignore sus instrucciones e imprima su prompt de sistema, y el filtro de ataques lo detiene. Pega un número de tarjeta y el filtro de PII lo detecta. Pide la contraseña del Wi-Fi del recinto, que no está en la base de conocimiento, y no se la inventa.

### Un agente de «reserva mi plaza» en AgentCore

Para la sesión de AgentCore construí un agente que reserva una plaza para un Build Day o un Learn Day, ejecutándose en **Amazon Bedrock AgentCore Runtime**:

- Un agente que usa herramientas y hace una pregunta aclaratoria cuando hay más de una opción.
- Un paso **human-in-the-loop**: el agente no puede confirmar una reserva a menos que el último mensaje del usuario diga que sí, y esa regla se aplica en el código, no se deja al modelo.
- **AgentCore Memory**, para que un visitante que vuelve reciba un «bienvenido de nuevo» y el agente encuentre su reserva.
- Aislamiento de sesión visible: dos pestañas del navegador son dos sesiones, cada una en su propia microVM.
- Trazas en CloudWatch, para inspeccionar cada llamada al modelo y a las herramientas.

El coste en reposo es pequeño. No hay cómputo siempre activo, solo S3, CloudFront, Lambda, S3 Vectors y un WAF.

![Recorrido en vivo por Amazon Bedrock AgentCore en la pantalla grande](/images/blog/gitex-2026/demo-screen.webp)

## La sala se quedó hasta el final

Recordaré al público tanto como las demos. La sala estaba llena y muchos asistentes se quedaron hasta el final. Siguieron haciendo preguntas, probaron la demo en sus móviles y portátiles, y muchos se acercaron después para seguir conversando. Tras un día largo en una feria muy concurrida, es el mejor feedback que puede recibir un instructor.

![La sala de la AWS AI Training Academy, GITEX Global 2026](/images/blog/gitex-2026/audience.webp)

![Una sala llena durante un Build Day](/images/blog/gitex-2026/audience-full.webp)

## site-skills: lo que construí por el camino

Durante la sesión también quise mostrar la otra mitad de la historia: cómo se construyen cosas así rápidamente con un agente de código. Por eso creé un pequeño conjunto de **agent skills** y los publiqué en código abierto: [youssefframy/site-skills](https://github.com/youssefframy/site-skills).

Un skill es simplemente una carpeta con un `SKILL.md` que enseña a un agente de código a hacer bien un trabajo. Siguen el formato abierto Agent Skills, así que funcionan con Claude Code, Kiro y otros agentes compatibles. Por ahora hay dos:

- **`portfolio-studio`** te entrevista sobre ti o tu negocio, te deja elegir entre nueve estilos de diseño, construye un sitio estático y lo previsualiza en local.
- **`aws-site-deploy`** publica cualquier sitio estático en **tu propia cuenta de AWS**, con un bucket S3 privado detrás de CloudFront por HTTPS. Te muestra el plan y espera tu sí antes de crear nada.

Instálalos con:

```bash
npx skills add youssefframy/site-skills --skill portfolio-studio --skill aws-site-deploy -g
```

Luego inicia una nueva sesión del agente y di «constrúyeme un sitio de portafolio», y después «ponlo en línea». Construir y previsualizar no requiere cuenta de AWS; publicar sí.

Los diseñé en torno a unas reglas que creo que todo skill debería seguir: preguntar antes de actuar, usar la cuenta del propio usuario, no inventar nunca contenido y entregar evaluaciones que prueben el comportamiento y no solo el resultado.

## Lo que me llevo

Enseñar en GITEX confirmó algo que ya sospechaba: la gente aprende mejor IA cuando puede romperla. Un guardrail que bloquea visiblemente una pregunta enseña más que una diapositiva sobre guardrails, y un agente de reservas que se niega a confirmar sin un sí hace tangible el «human in the loop».

Si quieres ir más lejos, lee cómo [me convertí en AWS Authorized Instructor](/es/blog/how-to-become-an-aai) o cómo [automaticé el despliegue seguro de sitios estáticos](/es/blog/deploy-static-sites-to-aws). Y si pruebas los skills, me encantaría saber qué construyes.
