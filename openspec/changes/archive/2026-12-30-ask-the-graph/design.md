## Decisions

- **Direction is that of what happens, not of the statement.** A model says that a unit "has input" a molecule, but the
  molecule comes first. Relations, chemical links and protein links all count as one step.
- **A chemical link is a step only between two models.** Whether a unit's output is its own input again is up to its model.
- **The list says only the first way to each box.** That keeps it as long as the number of boxes.
- **The trace belongs to the selection.** Selecting another box follows the flow from there, and clearing the selection
  ends it. It isn't in the page address, like the selection.
- **A row or a step in the list only moves the view.** Selecting it would start a new trace and lose the list.
- **The table is a view, not a panel.** It needs the width, and what is selected, joined or hidden stays the same. A trace
  leaves only its boxes in the table.
- **The table has "Comes from" and "Leads to" instead of inputs and outputs,** which are among them. The download has
  every field, with IDs and references.
- **No library for the table.** Graphs have at most a few hundred boxes.
