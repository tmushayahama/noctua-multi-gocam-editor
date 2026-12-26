# Proposal

## Why

The membrane across the top looked childish and the green did not suit the page. And to open models, a curator had to
know their IDs, or search on the landing page and come back.

## What Changes

- Navy, pale blue and gold instead of green, without the membrane at the top. Gold is where models meet: in the logo,
  on the page without models, and for boxes colored by "Shared"
- "(dev)" or "(beta)" next to the name, and the line about the testing version below it, as in the other workbenches
- "Find models" in the top bar, which searches all of Noctua like the landing page and opens several models at once
- "Search genes and terms" in the graph's toolbar is now "Find in graph"

Out of scope: the filters of the landing page for dates and obsolete terms.

## Capabilities

### New Capabilities

- `model-search`

### Modified Capabilities

- `graph-tools`: the new name of the search in the graph

## Impact

- `src/features/gocam/`: `ModelSearch.tsx`, `ModelFilters.tsx`, `FoundModels.tsx` and what they use (new)
- `src/features/search/slices/termSearchApiSlice.ts`: a word itself now comes before longer words, also in the dialogs
- `src/app/layout/`, `src/index.css`, `src/@noctua.core/theme/` and `src/features/pathway/graph/colors.ts`
