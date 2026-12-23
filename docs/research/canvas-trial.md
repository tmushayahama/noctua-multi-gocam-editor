# Canvas trial: 39 models in JointJS

Run on 2026-12-22 with a throwaway page, not app code.

**Result: keep JointJS, and use `@joint/core` 4 instead of `jointjs` 3.** `jointjs` is deprecated on
npm in favor of `@joint/core`.

![39 models, small text hidden](img/canvas-trial-39-models.png)

## What was drawn

The 39-model vision list, not joined: 150 units, 120 molecules and 237 arrows, inside organelle boxes
inside cell-type boxes. The unit boxes are the Visual Pathway Editor's own shape. Joining will make
the real graph smaller, so this is close to the worst case for our size.

## Speed

Time per frame in milliseconds, middle value and slowest 5%. 17 ms is a smooth 60 frames a second.

| Action                  | `jointjs` 3.7.7 | `@joint/core` 4.3.5 | `@joint/core`, twice the models |
| ----------------------- | --------------- | ------------------- | ------------------------------- |
| First view              | 3.2 s           | 3.3 s               | 5.0 s                           |
| Drag one unit           | 17 / 17         | 17 / 17             | 17 / 33                         |
| Drag a cell of 77 units | 17 / 83         | 17 / 67             | 17 / 100                        |
| Pan                     | 17 / 33         | 17 / 17             | 33 / 50                         |
| Zoom                    | 100 / 133       | 83 / 117            | 167 / 217                       |

- Dragging a cell box moves everything inside it.
- **Zoom is the slow part,** about 10 frames a second. Usable at 39 models, poor at twice that.
- Hiding small text when zoomed out did not make zoom faster, but it makes the gene names stand out.
  It is worth having for that reason.
- The two versions are equally fast. `@joint/core` was chosen because it is maintained, is 160 KB
  smaller, and drops jQuery, Backbone and our `lodash` override.

The browser had no graphics card (headless Chromium), so a curator's computer should do better. The
last column was measured before the molecule shape below was fixed, so it is slightly flattering.

## Moving shapes from the Visual Pathway Editor

- The unit box (`NodeCellList`) and the arrow (`NodeLink`) work unchanged.
- **The molecule (`NodeCellMolecule`) is invisible in version 4,** with no error. It uses CSS class
  selectors such as `.circle`, which version 4 turns off. It needs `joint-selector` names instead.
- Automatic layout is no longer built in. Call `dagre` directly, as the trial did.
