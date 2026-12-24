# Design

## Decisions

**A pool of molecules, not one molecule.** A GO-CAM says that a chemical is somewhere, not which molecule. What is in
the synaptic cleft can reach any receptor there. This overrules the rule of the first curator prototype that a cleft
belongs to its own synapse. With the 41 vision models there are 4 chemical links instead of 2.

**Currency chemicals in every form.** The GO wiki lists 19, each in its form at pH 7.3. Models also use other forms of
the same chemicals, and those are left out too. Sodium and
calcium are not on the list and do link.

**A shared species is enough.** A model about a host and a bacterium gives two species, and can link to a model of
either. Two models that give no species can link as well, but not one with and one without, as with complexes.

**One node per species of the maker.** Calcium in the cytosol of a human and of a mouse are two nodes, so no line
connects the two.

**A protein link only where nothing connects the boxes.** In the vision models 50 pairs of boxes qualify. In 37 of them
a relation says the same or more, so 13 lines are left.

**Protein links count for the layout,** like chemical links, so linked units come close to each other. Turning them on
or off arranges the graph again.

## Checked with the curators' models

| Models        | Shared units | Protein links | Chemical links                      |
| ------------- | ------------ | ------------- | ----------------------------------- |
| Fission yeast | 3 of 71      | 8             | Ubiquinol in the inner membrane     |
| Sphingolipids | 4            | 0             | None                                |
| Signaling     | 8 of 12      | 2             | None                                |
| Gut bacteria  | 1 of 9       | 0             | None. Serotonin lacks a location    |
| 41 vision     | 38 of 63     | 13            | cGMP, calcium (two places), glutamate |

## Risks / Trade-offs

- [More lines with many models] → each kind of link has a switch in the key
