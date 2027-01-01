## Why

Curators know the search of the Noctua landing page. Its left panel has a field for everything that models can be found
by. In our popup, genes, terms, chemicals, references, titles and model IDs could only be typed in the field at the top,
and nothing said so.

## What Changes

- The filters at the left have the groups and fields of the landing page, in the same order: annotations, contributor,
  date last modified, model.
- New there: any ontology term, obsolete GO term, gene product, chemical, reference, exact date, model IDs and title. The
  state "Delete" is new too.
- The field at the top stays, and suggests from all of them at once.
- Every filter is also listed below that field, with a way to remove it.
- A period includes its first and its last day. Noctua leaves both out, so they were missing.

Out of scope: the lookup of a PubMed title in the landing page, and its table.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `model-search`: a field for each kind of filter.

## Impact

Only the popup to find models. Nothing changes in the models.
