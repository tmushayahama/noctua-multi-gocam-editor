## Context

`dagre` places boxes but doesn't route lines around them, and it doesn't know about boxes inside boxes.

## Decisions

- **ELK for "Boxes".** It places nested boxes and routes the lines in one step. With the five models of a curator, no line
  crosses a box, and "Flow" reads like a drawn pathway.
- **In a worker.** Five models take about 0.8 seconds, in which the page would stand still. The old drawing stays until the
  new one is ready, and an answer that is no longer wanted is dropped.
- **Up to 130 boxes.** 41 models (197 boxes) take 6.5 seconds and fit only at 4%, where routes help nobody. Those keep the
  old layout, and so does everything if ELK fails or takes over 10 seconds.
- **After an edit nothing is arranged again,** so boxes and routes stay. A new line is straight.
- **A dragged box gets straight lines.** Routing again while dragging would move lines the curator didn't touch.
- **Near-misses are not routed.** They are not relations, and showing them must not move anything.
