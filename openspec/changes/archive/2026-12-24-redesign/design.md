# Design

## Decisions

**The page is a cell.** It looks like the drawings of cells in textbooks, where proteins are soft shapes in a crowded
cell. Curators know those, and every part of a GO-CAM has a place in one. A first version drew models as lines of a
transit map. It was tidy, but still looked like any other tool.

**Each enabler has its own shape.** The shape is worked out from the enabler's name, so it is the same in the graph, the
lists and the details, and after a reload. It is not the real structure of the protein.

**A white window up close.** Terms are read on white, not on a color. Zoomed out, the window goes and the shape gets
more pronounced.

**A membrane means a cell or an organelle.** Boxes of models have a plain outline, because a model is not a place.

**Beads in every layout.** Before, only the "Models" layout had a mark for each model.

**Atkinson Hyperlegible Next for text.** It tells 1, l and I, and 0 and O apart, as in OPN1LW. Headings have Bricolage
Grotesque.

**Nothing moves in the graph.** Only a few proteins drift in the membrane of the header, and not for those who ask their
system for less motion.

**Colors of models start away from red and green.** Those two mean inhibits and activates. With many models some
get close to them, so the bar at the end of an inhibition doesn't depend on color either.

**The graph lies behind the panels.** It then uses the whole page, and centering, zooming and "Fit to window" work
on the part that no panel covers.

**The key is part of the left column, not on the graph.** On the graph it covered boxes. In a low window it starts
closed, to leave room for the list of models.

**A number next to a term only when some models don't give it.** "7 of 7" on every line hid the lines that matter.

**The font goes into the exported file.** Text is measured in that font, and in another one it runs out of its
box. If the font can't be read, the picture is saved without it.

## Risks / Trade-offs

- [Colors repeat with many models] → the beads show how many models there are and which differ. The names are in
  the details
- [More to draw in each box] → with 41 models a redraw takes 2.4 to 2.9 seconds in development mode, and 2.5 before
