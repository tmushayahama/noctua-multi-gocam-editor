# Design

## Context

The graph is drawn with JointJS by `CamCanvas`. `ttl-quick-viz` has seven interchangeable renderers of one graph. The
prototype of the curators is the reference for what the page looks like.

## Goals / Non-Goals

**Goals:** a page a curator can read at once, viewers that keep selection, colors and panels, choosing models with
enough to go on, and never having to find the same models twice.

**Non-Goals:** all renderers of `ttl-quick-viz`. Three with a purpose each are easier to choose from than seven that
show the same.

## Decisions

- **One interface, two canvases.** `GraphCanvas` says what a viewer can do. `CamCanvas` draws "Boxes" and "Cell drawing"
  with different shapes; `NetworkCanvas` draws with Cytoscape, loaded when it is first chosen. The rest of the page
  doesn't know which one it has.
- **"Network" shows models first.** With 40 models the question is which of them connect, and by how much. Nodes are
  models and the width of a line is the number of shared units and links. "Units" shows each unit as a dot.
- **Gold is only for what models share**, in every viewer, as in the prototype. A box of one model is white with an
  outline in the color of that model.
- **Models have numbers**, as M1 and M2 in the prototype, so telling them apart doesn't take color.
- **The viewer is in the page address** (`?view=`), like the layout, so a shared link shows the same.
- **The popup keeps what is chosen** while filters change, so one list can come from several searches.
- **Lists are kept in the browser.** Noctua has no place for them. A download is the way to keep or share one: a table
  with the IDs, which can be opened again and also read in a spreadsheet. Any text with model IDs can be opened.

## Risks / Trade-offs

- A list is lost when the browser's data is cleared → the download, and it says where lists are kept
- Straight lines cross boxes when a graph is dense → "Flow" and "Network" show the same with less overlap
- "Network" can't be exported as SVG, which Cytoscape doesn't support → only PNG is offered there
