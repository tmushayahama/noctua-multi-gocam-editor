# Design

## Context

Measured on models from Noctua: of 1,500, 1,483 state one species, 13 none and 4 two. Of 2,500, 324 have
the same enabler and function more than once, most of them twice and some 11 times. One has a relation
between two copies.

## Decisions

**Species counts only when the enabler doesn't tell it.** Genes have an ID per species. Complexes have a GO
term, and a few units have a general ChEBI or PRO term. Comparing the species of every unit would keep
apart the same gene in a human model and in one of the few that state human and mouse.

**A complex in a model that states no species** joins only with others like it. The checks say "Species
missing".

**Copies are what the join rule says.** The same rule that joins two models joins two units of one model, so
opening another model never changes whether copies are together. The exception is joining on process: two
functions of a protein in one model are two steps, not copies.

**Which copy is asked, not guessed.** Before, a model and a box named one unit. Every place that relied on
that now names the copy by number and by what sets it apart, such as "copy 2 (Inputs: RGS11 Hsap)".

## Risks / Trade-offs

- [A box can hide that a model has two units] → it is marked "×2", listed under "More than once in a model",
  and an option such as "Same inputs and outputs" takes them apart
