# Design

## Decisions

**Two searches, in two places.** The top bar searches Noctua and changes which models are open. The toolbar of the graph
searches what is drawn. One field for both would mix results that do different things.

**One field instead of the landing page's list of filters.** What is typed is looked up as a gene, a term and a chemical
at the same time. Only what has a short list, such as species and groups, is chosen from one.

**What combines.** Noctua finds models with all of the genes, terms and references it is given, but with any of the
titles, states and groups. So those, and the species and contributor, are replaced when another one is chosen.

**Organisms that are studied most come first.** The term search has a gene called "rho" for thousands of species, and
bacteria came first.

**The IDs field stays on the left,** for lists that are pasted. IDs in the search field are opened too.
