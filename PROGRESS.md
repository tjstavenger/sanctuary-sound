# Project Progress

## Current status

Milestones 0–4 are merged. Milestone 5 is on
`milestone/5-optional-interpolation` for review.

## Last completed task

Added an optional estimated heatmap to the floor plan. Measured points remain
the default and stay visible in both modes. The estimate uses inverse-distance
weighting, clipped to the available points' convex hull and room outline.
The display shares the measured view's color scale.

## Files changed

- webapp/index.html, floor.js, interpolation.js
- tests/Test-Interpolation.js, tests/Test-LocalSite.ps1
- docs/COMPARISON_WEBSITE.md, PROGRESS.md

## Validation performed

- Interpolation and comparison JavaScript checks passed using the available
  JavaScript runtime.
- Floor data, comparison data and local subdirectory/download checks passed.
- Git whitespace check passed.

## Known issues / open questions

Measurement-to-location mapping and approximate marker placement still need
user confirmation. The heatmap estimates numeric values between sparse points
and cannot resolve local acoustic effects. No symmetry-assisted estimates or
spatial difference map are included. Visual browser review remains useful.

## Next recommended task

Review the heatmap and confirm the location mapping and marker placements
before merging Milestone 5.
