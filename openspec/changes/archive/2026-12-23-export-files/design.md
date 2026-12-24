# Design

## Decisions

**The joined graph has a form of its own.** The Collator specs suggest the YAML of single GO-CAM models. That
has no place for several models behind one unit, and such a file would look like a model to load into Noctua.
The JSON says in its first line that it is for reading only.

**Files have what is drawn.** Hidden models and what "Shared only" leaves out are not in them.

**Every term says which models give it.** That is the reason to join models, and it is lost in a picture.

## Risks / Trade-offs

- [Many models make a large picture] → PNG stays at 8,000 pixels. SVG has no limit
