# Noctua Multi GO-CAM Editor

A Noctua workbench for viewing and editing many GO-CAM models together.

React 19 + TypeScript, built with Vite, Redux Toolkit, Mantine and Tailwind (the same stack as
the Noctua Visual Pathway Editor).

## Development

```bash
npm install
npm run dev        # http://localhost:4212/workbench/noctua-multi-gocam-editor/
```

The app reads the Barista and Minerva locations from globals that the Noctua host injects.
Locally it falls back to a Barista at `http://localhost:3400` (see
`src/@noctua.core/data/constants.ts`). Log in through Barista, or open the app with
`?barista_token=<token>`.

## Tests

```bash
npm run test       # unit and component tests (Vitest)
npm run test:e2e   # browser tests (Playwright; first run `npx playwright install chromium`)
npm run lint && npm run type-check
```

## Build

```bash
npm run build            # → workbenches/noctua-multi-gocam-editor/public (inject.tmpl)
npm run build:beta-test  # → workbenches/noctua-multi-gocam-editor-beta/public
```

See [docs/workbench.md](docs/workbench.md) for how Noctua loads the build.

## Planning

Changes are planned with [OpenSpec](openspec/); see "Task Management" in [CLAUDE.md](CLAUDE.md).
Other documentation is in [docs/](docs/README.md).
