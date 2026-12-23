# Testing

| Need                     | Command                                     |
| ------------------------ | ------------------------------------------- |
| Unit and component tests | `npm run test`                              |
| One file                 | `npx vitest run tests/app/Toolbar.test.tsx` |
| Watch                    | `npm run test:watch`                        |
| Browser tests            | `npm run test:e2e` (`:ui`, `:headed`)       |
| Types and lint           | `npm run type-check`, `npm run lint`        |

Browser tests need Chromium once: `npx playwright install chromium`.

- `tests/` — Vitest with Testing Library and jsdom, mirroring `src/`. Only
  `tests/**/*.test.{ts,tsx}` runs. Render with `renderWithProviders` from
  `tests/test-utils.tsx`: it gives each test its own store and the Mantine theme.
- `e2e/` — Playwright. It starts its own server on port 4212 at `/` (`--mode e2e`), but reuses
  one that is already running there, so stop `npm run dev` first.
