## Decisions

- **One curve per line, not a route.** A route around everything needs corners, and with rounded ones it still looked
  boxy. One curve is easier to follow.
- **A line may pass behind a box when the way around is much longer.** With 5 models that is 2 to 6 of about 50 lines,
  where the cell drawing has 29 of 45. ELK had none, at the price of long loops.
- **Each line tries all pairs of sides,** with three sizes of curve, and takes the shortest that is free. Lines from top to
  bottom are preferred, like the graph as a whole. Short lines choose first, because they have the least room.
- **Lines have their own places at a side,** so arrowheads don't cover each other.
- **While dragging, a line changes sides only when it would have to turn back.** Working everything out again would make
  other lines jump.
- **No ELK.** `dagre` was there already, needs no worker and no waiting, and gives better pages for many models.

## Known cost

Up to three models stay in one row, so what they share is between them. That row is wide: the three example models open
at 29%, where ELK opened them at 54%. Unit names are about 10 px then, molecule names about 7 px. Two rows were tried:
39%, but RHO was no longer between its models and its lines ran across one of them.

With 12 models in "Models", about half of the lines (104 of 197) pass behind a box. In "Flow" it is 8.
