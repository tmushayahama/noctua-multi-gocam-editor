# side-panels Specification

## Purpose
Give the graph more room, or a panel, whichever the curator needs at that moment.

## Requirements

### Requirement: Resize a panel

The system SHALL let the curator make the panels beside the graph wider or narrower with a divider: by dragging it, or with
the arrow keys, Home and End. A double-click SHALL put back the width it had at first. A panel MUST NOT get so wide that
there is no room left for the graph. The graph SHALL stay where it is meanwhile.

#### Scenario: Drag

- **WHEN** the curator drags the divider beside "Open models" to the right
- **THEN** that panel gets wider, and the graph doesn't move

#### Scenario: Small window

- **WHEN** both panels are wide and the curator makes the window narrower
- **THEN** the panels get narrower too, and the graph can still be seen between them

### Requirement: Hide a panel

Each panel SHALL have a button "Hide the panel", which leaves a narrow strip with its name, "Models" or "Details".
Clicking the strip SHALL show the panel again as it was. "Fit to window" SHALL use the space of a hidden panel.

#### Scenario: Hide the details

- **WHEN** the curator hides the right panel and clicks "Fit to window"
- **THEN** the graph is fitted in the larger space, beside a strip that says "Details"

### Requirement: Remember the panels

The browser SHALL remember how wide each panel is and whether it is hidden.

#### Scenario: Reload

- **WHEN** the curator hides the left panel and reloads the page
- **THEN** it is still hidden
