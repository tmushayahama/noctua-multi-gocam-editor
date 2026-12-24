# Proposal

## Why

A PNG is all that can be saved now. Curators also want a picture that stays sharp in a paper, a list of what
the models share for a spreadsheet, and the joined graph for scripts.

## What Changes

- "Export PNG" becomes an "Export" menu
- A picture as SVG
- A table of the shared boxes with their models, as TSV
- The joined graph as JSON, for reading only

Out of scope:

- The YAML form of GO-CAM models for the joined graph, which the Collator specs suggest

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `graph-tools`: the export

## Impact

- `src/features/gocam/services/exportServices.ts` and `ExportMenu.tsx` (new), `exportPicture.ts` (was
  `exportPng.ts`)
