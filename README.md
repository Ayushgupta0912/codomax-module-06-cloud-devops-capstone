# Module 06 — Cloud & DevOps Capstone Project

**Student:** Ayush Gupta  
**Internship:** Codomax Digital Solutions  
**Module dates:** 16 November 2026 – 20 November 2026  
**Priority:** High

## Project: CloudOps Task Manager

A small task-management web application used to demonstrate cloud infrastructure integration, Git/GitHub, Docker, CI/CD automation, a managed database/authentication service, and active health monitoring.

> **Honest progress note:** The source files and configuration in this repository are a project starter. Do not claim a cloud deployment, Supabase integration, or CI/CD run is complete until you personally configure and verify it. Demo mode works with browser local storage and is not a managed database.

## Module objectives mapping

| Objective | Project implementation |
|---|---|
| Build, containerize, automate, deploy, monitor an application | Node.js web app, Dockerfile, Docker Compose, GitHub Actions, Render guide, `/health` and JSON logs |
| Integrate cloud infrastructure + Git + Docker + CI/CD + monitoring + managed DB/Auth | GitHub, Docker, GitHub Actions, Supabase Auth + Postgres with RLS, Render, scheduled health workflow |
| Final submission | GitHub repo, cloud deployment URL, Docker/Compose config, CI/CD workflows, architecture diagram |

## Quick start

Requirements: Node.js 22+, Git, and Docker Desktop with Linux Engine running.

```powershell
Copy-Item .env.example .env
npm run check
npm test
docker compose config
docker compose up --build -d
docker compose ps
```

Open `http://localhost:3000`. The app runs in demo mode until Supabase is configured. Use `docs/setup-and-deploy.md` to configure Supabase, push to GitHub, deploy to Render, and enable monitoring.

## Architecture

See `docs/architecture.md` for a Mermaid architecture diagram and component explanation.

## API endpoints

- `GET /` — web application.
- `GET /health` — health response suitable for uptime checks.
- `GET /ready` — readiness response.
- `GET /api/info` — application version/runtime/workflow information.
- `GET /config.json` — exposes only the Supabase URL and public anon/publishable client key; never place service-role secrets here.

## Security notes

- Supabase `service_role` or secret keys must never be placed in frontend environment variables or committed to Git.
- Run `sql/schema.sql` and confirm RLS is enabled before using the managed database.
- The RLS policies restrict each signed-in user to their own task rows.
- `.env` is ignored by Git. Commit only `.env.example` with blank values.

## Repository contents

- `server.js`, `public/` — application and API.
- `Dockerfile`, `compose.yaml` — container build and local orchestration.
- `test/` — Node.js built-in automated tests.
- `.github/workflows/ci-cd.yml` — syntax, tests, Docker build, optional Render deploy hook.
- `.github/workflows/monitor.yml` — scheduled/manual public health check.
- `sql/schema.sql` — Supabase table and RLS policies.
- `docs/` — setup, architecture, evidence guide.

## Current verification

The project is prepared for local validation. Run `npm run check` and `npm test` on your laptop, then run the Docker Compose workflow and capture your own evidence. Remote CI, cloud deployment, Supabase authentication, and active monitoring are pending until configured in your accounts.
