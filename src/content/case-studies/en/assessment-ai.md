---
lang: en
urlSlug: ai-assessment-authoring
projectId: assessment-ai
title: AI-assisted assessment authoring
description: "Case study: a GPT-based prototype for AI-assisted assessment authoring at Blackboard (Anthology), with instructor approval before any change applies."
org: Blackboard (Anthology)
period: 2020–2026
role: Mid-Senior Software Engineer
note: Internal prototype, no public link. Other teams later shipped these features in the product.
diagram: assessment-flow
order: 1
---

## Context

Blackboard is a learning platform serving 100M+ registered users across 70 countries and nearly 1,000 institutions. During the company's AI innovation week, I proposed exploring how AI could help instructors author assessments.

## My role

I proposed the idea and built the prototype, as a Mid-Senior Software Engineer on a distributed Agile team.

## Key technical decisions

- **Course context as input.** Questions are generated from the course context, with a difficulty level the instructor selects.
- **Three assists in one flow.** Question generation, enhancement of the instructor's own text, and suggested grading feedback.
- **The instructor approves every change.** Nothing the model suggests is applied until the instructor accepts it.
- **React inside the existing Angular views.** The prototype is built in React and integrated with the platform's existing Angular views.

## Outcome

I presented it as a demo; other teams later refined, extended and shipped these features in the product.
