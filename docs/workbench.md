# Noctua workbench

Noctua scans its workbench directories at startup. Each folder in `workbenches/` here is one
workbench, and the folder name is its ID and its route:

| Folder                                        | Built by                  | Served at                                    |
| --------------------------------------------- | ------------------------- | -------------------------------------------- |
| `workbenches/noctua-multi-gocam-editor/`      | `npm run build`           | `/workbench/noctua-multi-gocam-editor/`      |
| `workbenches/noctua-multi-gocam-editor-beta/` | `npm run build:beta-test` | `/workbench/noctua-multi-gocam-editor-beta/` |

```
workbenches/<id>/
├── config.yaml        # menu name, page name, type, help link
└── public/            # build output, replaced by every build
    ├── inject.tmpl    # the built index.html, renamed
    └── assets/
```

Noctua skips a workbench that has no `public/inject.tmpl`, so build before pointing Noctua at
this folder. To load it, add this repository's `workbenches/` directory to the list Noctua is
started with (`--workbenches`, space-separated).

## Type: universal

`config.yaml` sets `type: "universal"`: the workbench is listed on the Noctua landing page and
Noctua passes it no model. The other candidate, `model`, is opened from one model's page, and
Noctua answers with an error when the URL has no `model_id`. This app shows many models, so it
can't depend on one.

## What the host provides

- **Globals** — `window.global_barista_location`, `window.global_minerva_definition_name` and
  others. Read them through `ENVIRONMENT` in `src/@noctua.core/data/constants.ts`, which has
  the fallbacks for local development.
- **Login** — a `?barista_token=` query parameter, handled in `src/features/auth/`.
- **Stylesheets** — Noctua's page links Bootstrap 3 and its own CSS, which fight Mantine and
  Tailwind. `disableShellStylesheets()` turns them off before the first render, and `index.css`
  resets what is left.

## Environments

`.env.<mode>` files are committed and hold no secrets.

| Mode          | `VITE_APP_ENV` | Used by                            |
| ------------- | -------------- | ---------------------------------- |
| `development` | `dev`          | `npm run dev`, `npm run build:dev` |
| `staging`     | `beta`         | `npm run build:beta-test`          |
| `production`  | `prod`         | `npm run build`                    |

`VITE_BASE_URL` is the route above and `VITE_OUTPUT_PATH` the build folder. To build without
touching `workbenches/`, override it: `VITE_OUTPUT_PATH=dist npx vite build --mode production`.
