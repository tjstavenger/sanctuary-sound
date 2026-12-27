# Project Progress

## Current status

Milestones 0–3 are merged. Milestone 4 is in progress on
`milestone/4-measured-floor-plan`. Review is pending.

## Last completed task

Added a measured-point floor-plan preview with a simplified blueprint outline,
speaker landmarks, selectable session, speaker, metric and frequency, keyboard
selectable markers and a values table. The separate location file follows the
annotated plan and the supplied location descriptions. The map uses individual
measurement values and a common color scale. No interpolation is included.

## Files changed

- webapp/index.html, styles.css, floor.js, floor-locations.json, floor-data.json
- processing/Build-FloorData.ps1, tests/Test-FloorData.ps1
- docs/COMPARISON_WEBSITE.md, source-data/floorplan/locations.txt, PROGRESS.md

## Validation performed

- Floor data generation and identity/coordinate checks passed.
- Git whitespace check passed.

## Known issues / open questions

The preview assumes numbered REW measurements refer to the same numbered
positions for each session and speaker. Confirm this mapping before finalizing
the map or enabling spatial differences. Marker coordinates are approximate
from the annotated image. T20 screening does not validate the acoustic fit.
No interpolation or deployment is configured.

## Next recommended task

Confirm the numbered location mapping and marker placements with the user,
then finalize Milestone 4 for review.
