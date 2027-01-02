## Decisions

- **Arrangements are in the browser, not in the models.** One place per unit can't fit every set of models it is shown in,
  and saving one would change models that the curator only looks at.
- **One for each set of models with its viewer, layout and options,** whatever the order of the models. The Visual Pathway
  Editor keeps one for each model and never removes any. Here the latest 30 are kept.
- **All or nothing for the boxes around units.** When nothing is new and every unit has the same size, everything goes back
  exactly. Otherwise the units go where they were, and the boxes are drawn around them.
- **An arrangement is dropped in "Models" when a unit has become shared,** or is no longer, because then it belongs
  somewhere else.
- **Undo is for moves only.** Changes to models are not undone this way, because they are saved in Noctua.
- **Pointing stops while the view moves or zooms.** Fading changes every shape, which would make that slow.
- **Names of relations are above all lines and below units.** Otherwise a later line runs through the name of an earlier one.
- **A hidden panel leaves a strip with its name,** so it can be found again. What is in the panel stays as it was.
