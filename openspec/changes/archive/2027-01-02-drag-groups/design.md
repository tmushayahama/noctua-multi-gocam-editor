## Decisions

- **This replaces an earlier decision.** The inside of a box was background, because in "Models" the boxes leave little
  room to move the view from. Now that holds only for a box that can fill the view.
- **The size of the box decides, not where it is,** so the same box does the same until the curator zooms. It has to be
  larger than the view in both directions: next to one that is only too high there is still empty space.
