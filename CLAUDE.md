# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Resume-Optimizer is a Next.js (App Router) frontend that optimizes a resume based on a provided job description.

## Commands

```bash
npm run dev       # start dev server (localhost:3000)
npm run build     # production build
npm run start     # serve production build
npm run lint      # ESLint
```

## Stack

- **Next.js 15** with App Router (`src/app/`)
- **TypeScript**
- **Tailwind CSS v4** (config via `globals.css`, no `tailwind.config.*`)
- **shadcn/ui** — components live in `src/components/ui/`, add new ones with `npx shadcn@latest add <component>`
- **`src/lib/utils.ts`** — exports `cn()` (clsx + tailwind-merge) for conditional class merging

## Architecture

```
src/
  app/          # Next.js App Router pages and layouts
  components/
    ui/         # shadcn/ui primitives (auto-generated, don't edit manually)
  lib/
    utils.ts    # cn() helper
```

Custom application components go in `src/components/` (outside `ui/`). Server Components are the default; add `"use client"` only when needed (event handlers, hooks, browser APIs).
