# Project Progress

## Current status

Milestones 0–5 are merged. Milestone 6 is in progress on
`milestone/6-sweep-variability`.

## Last completed task

Added an optional within-sweep spread summary. It calculates the population
standard deviation across 180 log-frequency bins for each sweep, then reports
the mean and range of the ten deviations separately for each speaker and
session. The table also shows the new-minus-old mean difference.

Added labeled dashed outlines for the four seating areas, traced from the
annotated plan. The outlines are orientation aids and remain visible in both
measured-point and estimated modes.

## Files changed

- processing/Build-ComparisonData.ps1, webapp/comparison-data.json
- webapp/index.html, webapp/comparison.js, webapp/styles.css
- tests/Test-ComparisonData.ps1, tests/Test-Comparison.js
- docs/ACOUSTIC_METHODOLOGY.md, docs/COMPARISON_WEBSITE.md, PROGRESS.md

## Validation performed

- Comparison data build and independent variance check passed.
- Comparison and interpolation JavaScript checks passed using the available
  JavaScript runtime.
- Floor data and local subdirectory/download checks passed.
- Git whitespace check passed.

## Known issues / open questions

The spread includes broad tonal tilt and detail retained by the display bins.
It does not measure seat-to-seat variation or establish sound quality. Physical
location mapping and marker placement still require user confirmation. Visual
browser review of the new expandable summary remains useful.

## Next recommended task

Review the within-sweep summary and its interpretation before selecting a
separate spatial-variability analysis for Milestone 6.
