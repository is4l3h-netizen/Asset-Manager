# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains the Ertikaz Risk & Crisis Association digital platform — a comprehensive Arabic-language institutional website for a Saudi nonprofit organization.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite (Arabic RTL, Tajawal font)

## Ertikaz Platform

The main artifact is a full-stack institutional web platform for "ارتكاز للمخاطر والأزمات":

### Frontend Pages
- `/` — Home page with hero, impact stats, featured news, projects grid
- `/projects` — Projects grid with status filter (active/completed/upcoming)
- `/projects/:id` — Project detail with goals, impact metrics, progress
- `/news` — Media center with category/year/search filters
- `/news/:id` — News article detail with related articles
- `/governance` — Governance & transparency documents (NCNP compliance)
- `/admin` — Admin dashboard (credentials: admin/ertikaz2024)

### Admin Dashboard Features
- Impact statistics overview
- Projects CRUD management
- News articles CRUD management
- Governance documents CRUD management

### Design
- Full Arabic RTL layout
- Dark navy blue (#0D2137), gray, orange/red (#E05A2B) palette
- Tajawal Arabic font (Google Fonts)
- Responsive for mobile and desktop

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Tables
- `projects` — Organization projects and initiatives
- `news` — News articles and press releases
- `governance_documents` — Governance and transparency documents

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
