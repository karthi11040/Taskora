# Architecture decisions

## ADR-001: Resource-fact PBAC

Taskora uses a validated YAML policy document interpreted by one authorization engine. The engine receives trusted facts derived from the database and the validated candidate state. It has no role model, role claim, or owner bypass. This implements the assignment's PBAC requirement while keeping policy changes reviewable.

## ADR-002: FastAPI + Next.js

The official assignment permits FastAPI and Next.js. The browser calls a same-origin Next.js proxy; FastAPI remains the API and source of OpenAPI documentation.

## ADR-003: Source precedence

The official assignment PDF wins over the build kit and reference handbook. No material contradiction was found in the initial review. The kit's stricter refresh-token and YAML-PBAC choices are adopted as documented engineering enhancements.

