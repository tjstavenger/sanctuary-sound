# Project Progress

## Current status

Milestones 0–7 are merged. PR #8 was approved and merged into main.
GitHub Pages was published at https://tjstavenger.github.io/sanctuary-sound/.
The seating heatmap update is prepared on `fix/seating-heatmap-coverage` for the Pages workflow.

## Last completed task

Extended the optional estimated heatmap across the four marked seating sections.
The map retains measured markers and leaves aisles and other areas uncolored.
Added a higher-contrast blue-to-red scale and a numeric legend that updates with
the selected measurement. Estimates beyond the measured boundary are labeled
as less reliable extrapolations.

## Files changed

- webapp/floor.js, webapp/index.html, webapp/styles.css
- tests/Test-Interpolation.js, docs/COMPARISON_WEBSITE.md, PROGRESS.md

## Validation performed

- Interpolation and comparison JavaScript checks passed in the available JavaScript runtime.
- Floor data, local site and Pages build checks passed.
- A standalone browser preview confirmed seating-section coverage and the legend.
- Git whitespace check passed.

## Known issues / open questions

Floor-plan placement remains provisional. Estimates beyond the measured region
are especially uncertain. Original MDAT metadata has not been fully decoded.
The local HTTP preview was unreachable from the browser, so visual verification
used a standalone preview with the same map code and data.

## Next recommended task

Verify the seating heatmap on the published site after the merge.
