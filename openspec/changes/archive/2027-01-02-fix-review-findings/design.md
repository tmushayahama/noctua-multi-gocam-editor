## Decisions

- **One rule for deleting.** A term is deleted when no relation of the model leads to it any more, apart from those the
  curator removed. All relations of a model are kept for this, also of what is in no unit, such as a function without an
  enabler.
- **A term is shown once in the form,** under the relation nearest to the unit. Removing it there takes away that relation
  only, so it stays when another one leads to it.
- **Below a shared term nothing can be removed,** because it would change the other unit too. Its evidence can be changed.
- **After a lost connection every open model may have changed.** Noctua does not say what was missed. Reading up to 47
  models again without being asked would be hard on the server, so the curator chooses.
- **Reloading in a dialog keeps the form** when the unit or relation has the same terms, relations and evidence as before.
  Otherwise the form starts again, because saving would bring back what someone else changed.
- **The layout of "Network" gets the same random numbers every time.** Starting without random positions would also be the
  same every time, but tangles the lines.
