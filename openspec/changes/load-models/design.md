# Design

## Context

See proposal.md for motivation. The Visual Pathway Editor (VPE) reads one model per page and keeps it
in a single slot. Its parser is the reference for how a Minerva model becomes activities.

Checked against Noctua's public server on 2026-12-22:

- Errors come back as HTTP 200. Minerva marks them `"message-type": "error"`, Barista
  `"message_type": "error"`.
- An unknown ID gives a Java `UnknownIdentifierException` in `message`.
- Reading one model took 0.4 s without the reasoner and 3.3 s with it. The `root-type` values were
  identical.

## Goals / Non-Goals

**Goals:**

- One cached copy per model, so models can be added, removed and later reloaded one at a time
- Data shaped like VPE's, so its editing code can be brought over later

**Non-Goals:**

- Evidence, contributors and comments. They are parsed when something shows them (#5).

## Decisions

**The page address is the only record of which models are open.** Keeping a second list in Redux would
need syncing. Changes replace the current history entry, so Back leaves the page instead of undoing
one model at a time.

**One RTK Query cache entry per model, keyed by its `gomodel:` ID.** Adding a model creates one entry
and touches no other. VPE marks every model as out of date after a save; separate entries let us
refresh only the ones that changed.

**Reads never send the token.** Barista serves `m3Batch` without one, as VPE does when logged out. The
token stays out of request addresses, and logging in does not reload 39 models.

**Reads skip the reasoner.** VPE always turns it on. We only need `root-type`, which does not depend
on it.

**Every node, edge and activity carries `modelId`,** and keeps Minerva's individual ID as `uid`. An
edge has no ID in Minerva, so its `uid` is made from subject, relation and object. VPE uses a random
one, which would change on every reload and lose layout positions.

**An activity stops at other functions and at chemicals.** VPE decides which relations to follow from
its shape file. We follow everything except into another molecular function or a chemical, so a
relation missing from that file is not lost.

**Login links are worked out from the current address.** They were calculated once, when the page
opened, so logging in would have dropped any model added since. The login token is also removed when
the address is rewritten, because the router still remembers the address it started with.

## Risks / Trade-offs

- [Address length: 39 IDs are about 700 characters] → Fine for browsers and Noctua. A saved list would
  be needed for hundreds.
- [A model that failed to load stays failed until it is removed and added again, or the page is
  reloaded] → Accepted; a retry button can come later if curators ask.
