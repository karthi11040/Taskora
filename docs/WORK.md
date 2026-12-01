# Taskora work log

Status values: TODO, IN_PROGRESS, VERIFIED, BLOCKED, DEFERRED.

## Source and scope

- Official source: `Full_Stack_Engineer_Assignment (1).pdf` (read 2026-12-01); it is authoritative.
- Guidance: ARTH reference PDF and Taskora build kit (all kit Markdown reviewed).
- Chosen stack: Next.js/TypeScript/Tailwind, FastAPI, PostgreSQL, SQLAlchemy, Alembic, YAML PBAC. No RBAC.
- Decision: owner and member are project-resource relationships, never global roles or JWT claims.

| Phase | Requirement | Status | Evidence / next action |
|---|---|---:|---|
| P01 | Scaffold, configuration, Compose topology | IN_PROGRESS | Root env contract, backend dependency manifest and project layout created; Compose remains TODO. |
| P02 | Schema and Alembic migration | IN_PROGRESS | PostgreSQL SQLAlchemy models and DB constraints added; Alembic revision remains TODO. |
| P03 | JWT/session authentication | IN_PROGRESS | Registration, login token issuing, bearer parsing and `/auth/me` started; persistent sessions/refresh/logout remain TODO. |
| P04 | Central YAML PBAC | IN_PROGRESS | Safe YAML parser, strict predicate allowlist, bounded recursive evaluator, and mandatory policies added; route coverage/tests remain TODO. |
| P05 | Projects, members and tasks APIs | TODO | Implement after P03/P04. |
| P06 | Scoped dashboard/OpenAPI | TODO | Implement with API routes. |
| P07 | Authentication UI | IN_PROGRESS | Login/register screens and same-origin API calls exist in uncommitted `frontend/src/app`; session bootstrap is not implemented. |
| P08 | Workspace UI | TODO | Implement after API contract. |
| P09 | Tests and security checks | TODO | Baseline run found no backend/frontend tests and no Compose file; see `docs/test-report.md`. This is work to implement, not an external blocker. |
| P10 | Docker fresh-stack verification | TODO | Do not claim before execution. |
| P11 | Refresh/audit/CI hardening | TODO | Only after mandatory path is green. |
| P13 | Documentation/final audit | TODO | Final evidence-based review. |

## Actual environment checks

- 2026-12-01: Python 3.14.5, Node 24.16.0, npm 12.2.3, Docker 29.9.3, Docker Compose 5.7.1 available.
- 2026-12-01: Local repository was empty/uncommitted except untracked `.codegraph/`; no source was overwritten.
- 2026-12-01: Remote `karthi11040/Taskora` has only an initial README and LICENSE. No remote push is authorized.
- 2026-12-01: `python -m compileall -q backend\\app` exited 0; `git diff --check` exited 0. These checks validate syntax/whitespace only, not application behavior.
- 2026-12-01: `python -m pytest -q backend\\tests` exited 4 because the directory does not exist; no T01-T27 case is verified. Compose and frontend checks cannot run because their required files are absent.
- 2026-12-01: `git log --oneline` shows one local milestone, `05ec496`; the worktree contains uncommitted frontend files and test-report updates. No remote push was performed.

## Current next step

Complete the backend authentication session lifecycle, service APIs, tests, migrations and Compose before the frontend integration slice.

