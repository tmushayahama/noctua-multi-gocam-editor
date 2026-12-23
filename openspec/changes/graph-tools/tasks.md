# Tasks

## 1. Data

- [x] 1.1 Read evidence and unit fields from the models. Verify: `npm run type-check`
- [x] 1.2 Add the join options (#4). Verify: the 16 rod and cone models give 29 boxes, 31 with the same
      components, and 35 with the same cell type as well
- [x] 1.3 List units that did not join and mixed boxes (#8). Verify: 7 for rod and cone, 29 for vision

## 2. Page

- [x] 2.1 Add the toolbar: search, join options, layout, colors, shared only, fit and export (#4, #6)
- [x] 2.2 Add the side panel with details and checks (#5, #8)
- [x] 2.3 Add colors, highlighting, short labels when zoomed out and selection to the canvas (#6)
- [x] 2.4 Add the cell type layout (#7)

## 3. Check in the browser

- [x] 3.1 Turn options on and off with the 16 rod and cone models. Expect the counts above and no model
      to load again
- [x] 3.2 Search for `cngb3` and open the result. Expect 8 models, both complexes' components, and
      "Models differ"
- [x] 3.3 Color by model, highlight a model, show only shared boxes. Expect 16 boxes in the last case
- [x] 3.4 Select with Shift+click and Shift+drag, then drag a selected box. Expect all of them to move
- [x] 3.5 Export a PNG. Expect the same picture with readable text
- [x] 3.6 Open a link with `layout=cells`. Expect a box for rods and one for cones, 35 units in total,
      and the units to move with their cell
- [x] 3.7 Open the 39 vision models. Expect colors and checks within about a second, and the
      cell type layout within a few seconds
