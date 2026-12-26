# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Noctua Multi GO-CAM Editor — a React 19 + TypeScript SPA, embedded in Noctua as a workbench, for viewing and editing many GO-CAM models together. It follows the Noctua Visual Pathway Editor's stack: Vite, Tailwind CSS v4, Redux Toolkit + RTK Query, Mantine v9.

So far it opens models from a list of IDs, draws them as one graph with matching units joined, and has tools to read that graph (join options, details, search, colors, layouts by cell type or model, checks) and dialogs to change it: single units and relations, or one term in many models.

### Directories to Ignore

- `./workbenches/*/public/` — compiled deploy output; do not analyze or hand-edit.

## Commands

- `npm run dev` — dev server on port **4212**, under `/workbench/noctua-multi-gocam-editor/`
- `npm run start` — same on host `0.0.0.0` (variants: `start:development`, `start:staging`, `start:production`)
- `npm run build` — type-check, then build into `workbenches/noctua-multi-gocam-editor/public`
- `npm run build:beta-test` — same into `workbenches/noctua-multi-gocam-editor-beta/public`, in `staging` mode
- `npm run test` — Vitest (only `tests/**/*.test.{ts,tsx}`); single file: `npx vitest run tests/app/Toolbar.test.tsx`
- `npm run test:e2e` — Playwright; stop any dev server on 4212 first, since it is reused
- `npm run lint` / `lint:fix`, `npm run format`, `npm run type-check`
- CI (`.github/workflows/ci.yml`) runs type-check, lint, unit tests and a build. The stricter checks wait until the repository moves to `geneontology`.

Env files are `.env.<mode>` (committed, no secrets); runtime vars are prefixed `VITE_`. See `docs/workbench.md` for the build output, workbench type and what the Noctua host provides.

## Architecture

- `src/@noctua.core/` — shared library: dialogs, menu, toast, theme, constants. Some components keep their Redux slice alongside.
- `src/app/` — store (`store/store.ts`, `store/apiService.ts`), typed hooks (`hooks.ts`), layout, and the page (`MultiGocamEditor.tsx`).
- `src/features/` — self-contained feature modules (components, hooks, models, services, slices):
  - `auth/` — Barista token (`?barista_token=`, then localStorage) and user info
  - `gocam/` — open models (`?ids=`), reading them from Barista, the parser from Minerva JSON to activities, and joining activities across models (`joinServices.ts`). `chemicalLinks.ts`, `proteinLinks.ts` and `nearMisses.ts` work out links that are in no model. `noctuaSocket.ts` hears about changes made elsewhere. `ModelSearch.tsx`, in the top bar, finds models in all of Noctua (`GraphSearch.tsx` only looks in the open graph)
  - `editing/` — dialogs that change units and relations. A form edits a draft; `operations.ts` turns the differences into Minerva requests; `saveApiSlice.ts` saves one model and undoes a failed save with `reset`. `bulkPlan.ts` is the same change in many models
  - `pathway/` — the JointJS canvas (`@joint/core` 4, laid out with `dagre`), its toolbar and side panel. Join options and layout live in the page address (`?match=`, `?join=`, `?layout=`), the rest of the view in `viewSlice.ts`
  - `search/` — ontology term search (GOlr, read as JSONP)
  - `users/` — contributor and group types, and the list of groups
- `tests/` — Vitest specs mirroring `src/`; `e2e/` — Playwright specs.
- `workbenches/` — the Noctua workbench definitions (`config.yaml`) and their build output.

A box can hold several units of one model (`copies.ts`), so a box and a model don't name one unit: pass
its `uid`, and count models with `getModelIds`.

The page is navy, pale blue and gold, and gold is where models meet. The graph is drawn as a cell: units are proteins, models are colored beads on them, cell types have a membrane. Shapes
come from `blobs.ts`, colors from `graph/colors.ts` (`getModelBead` for a model) and `index.css`. The graph lies behind
the panels, so fit and center it in the free part (`frame` in `camCanvas.ts`).

A save changes one model, and every request needs an ID from `createPacketId()`, or the page reports its own change as someone else's.

RTK Query endpoints are injected into the one `apiService` and pass absolute URLs. New slices are registered in `store.ts`.

## Enforced Patterns

- **Typed Redux hooks only** — import `useAppDispatch`/`useAppSelector` from `src/app/hooks.ts`; the `react-redux` ones are lint errors.
- **`import type`** for type-only imports.
- **Path alias** — `@/*` for `src/*`, `@tests/*` for `tests/*`.
- **UI library** — Mantine for components, Tailwind for layout and utilities. Use the dialog wrappers in `src/@noctua.core/components/dialog/` over raw `<Modal>`.
- **Unused parameters** — prefix with `_`.

## Conventions

- Prettier: no semicolons, single quotes, 2-space indent, 100-char width, `arrowParens: avoid`. Tailwind classes are auto-sorted.
- Naming: PascalCase for components, camelCase for hooks and utilities.

## Task Management

Non-trivial work is tracked with [OpenSpec](openspec/) (`spec-driven` schema; project rules in `openspec/config.yaml`).

- `openspec/specs/<capability>/spec.md` — current behavior of the app, one folder per capability.
- `openspec/changes/<name>/` — work in progress: `proposal.md`, `design.md`, `tasks.md`, and delta specs under `specs/`.
- Workflow: `/opsx:explore` (think) → `/opsx:propose` (create change) → `/opsx:apply` (implement, ticking `tasks.md`) → `/opsx:archive` (merge deltas into `specs/`).
- Resuming after context loss: read the open change's `tasks.md`; unchecked boxes are the checkpoint.

## Git Commits

- **Never** add `Co-Authored-By: Claude ...` trailers (or any Claude attribution) to commit messages.
- Keep messages short: a one-line subject plus a few brief bullets, not paragraphs.
