---
lang: es
urlSlug: ai-assessment-authoring
projectId: assessment-ai
title: Autoría de evaluaciones asistida por IA
description: "Caso de estudio: prototipo funcional con GPT para la autoría de evaluaciones asistida por IA en Blackboard (Anthology), con aprobación del instructor."
org: Blackboard (Anthology)
period: 2020–2026
role: Ingeniero de Software Mid-Senior
note: Prototipo interno, sin enlace público. Después lo desarrolló otro equipo.
diagram: assessment-flow
order: 1
---

## Contexto

Blackboard es una plataforma de aprendizaje con más de 100M de usuarios registrados en 70 países y cerca de 1.000 instituciones. En la semana de innovación con IA de la compañía, propuse explorar cómo la IA podía ayudar a los instructores a crear evaluaciones.

## Mi rol

Propuse la idea y la llevé a un prototipo funcional para presentarlo como demo, como Ingeniero de Software Mid-Senior en un equipo ágil distribuido.

## Decisiones técnicas clave

- **El contexto del curso como entrada.** Las preguntas se generan con el contexto del curso y con el nivel de dificultad que elige el instructor.
- **Tres ayudas en un mismo flujo.** Generación de preguntas, mejora de los textos del propio instructor y sugerencia de retroalimentación de calificación.
- **El instructor aprueba cada cambio.** Nada de lo que sugiere el modelo se aplica hasta que el instructor lo acepta.
- **React dentro de las vistas existentes en Angular.** El prototipo está construido en React e integrado con las vistas existentes en Angular.

## Resultado

Una demo funcional. Después otro equipo la retomó y desarrolló las funcionalidades de IA, junto con otras ideas de esa semana.
