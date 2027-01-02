# related-models Specification

## Purpose

Help a curator find models that belong with the ones they have open.

## Requirements

### Requirement: Suggest related models

The system SHALL offer **Find related models** when a model is open. It SHALL list models that are not
open and have a gene product in common with the open ones, those with the most in common first, each
with its title, state and the reason, such as "Also has RHO, GNAT1". Each SHALL have an **Open** button. When models can
be missing from the list, it SHALL say why.

#### Scenario: Models of the same pathway

- **WHEN** the curator opens a model with RHO and GNAT1 and clicks **Find related models**
- **THEN** other models with RHO or GNAT1 are listed with the genes they share

#### Scenario: None

- **WHEN** no other model shares a gene product
- **THEN** the list says "No related models found."

#### Scenario: Search fails

- **WHEN** Noctua can't be reached
- **THEN** the list says "Couldn't search Noctua."

#### Scenario: A part fails

- **WHEN** Noctua answers for some gene products and not for others
- **THEN** what was found is listed, with "Noctua didn't answer for some gene products, so models may be missing."

#### Scenario: Too many models

- **WHEN** a gene product is in 100 models or more
- **THEN** the list says "Some gene products are in too many models to list all of them."
