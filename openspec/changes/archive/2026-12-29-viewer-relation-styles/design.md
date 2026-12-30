## Context

The styles come from `globals/relations.ts` of `@geneontology/web-components` 1.1.0.

## Decisions

- **One table, `relationStyles.ts`, for all views.** It has the color, the dashes and the end of each relation, and the
  path of each end, which JointJS, the preview of a model and the key all draw. Cytoscape has the same ends built in.
- **A copy, not a dependency.** The package doesn't export its table, and brings a whole viewer with it.
- **Text on lines is a darker shade.** Light green and light red can be seen as a line but not read as letters.
- **Relations the viewer doesn't list are gray with an arrowhead.** The viewer draws them light gray without one, which
  hides their direction.
- **Only the relations of the open graph are in the key.** All eleven would leave little room for the list of models.
- **An input is drawn from the molecule to the unit in the network and the preview too,** as it already was in the boxes.
