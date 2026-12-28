# Project Progress

## Combined speaker stage prompts

Added copy-and-paste AI Coding Agent prompts for all five combined speaker
stages, including branch, PR, validation and review stopping points.
Files changed: `docs/COMBINED_SPEAKER_PLAN.md` and `PROGRESS.md`.
Validation: reviewed prompts against stage scope and ran `git diff --check`.
No runtime changes. Next task remains Stage 1 pairing and timing validation.

## Heatmap frequency-range planning

Added Stage 5 to the combined speaker plan for bass, midrange, treble and
full-range heatmaps. It specifies log-frequency weighted power summaries,
normalization, prediction labels and validation checks.

Files changed: `docs/COMBINED_SPEAKER_PLAN.md` and `PROGRESS.md`.
Validation: documentation review and `git diff --check`. No runtime changes.
The band summaries and L+R timing remain unvalidated. Next task remains
validation of one old and one new pair against REW A+B.

## Combined speaker planning

Created a staged plan for measured L/R selections and a validated predicted
L+R view, with optional RMS and vector average diagnostics. The plan covers
timing verification, calculation tests, normalization, UI and spatial limits.

Files changed: `docs/COMBINED_SPEAKER_PLAN.md`, `docs/IMPLEMENTATION_PLAN.md`,
and `PROGRESS.md`.

Validation: reviewed the existing exported SPL/phase fields and timing headers
and checked REW's averaging documentation. Documentation whitespace was checked
with `git diff --check`. No runtime behavior changed.

Open issue: relative phase and timing must be verified against REW before
publishing a vector prediction. No combined response has been validated yet.
Next recommended task: validate one old and one new pair against REW A+B.

## Chart reading guides (feature branch)

Added short, selection-aware explanations for frequency response, C50, C80,
T20 and difference views. The floor map explains its selected metric, color
scale and estimated locations. The sweep spread table now has a plain-language
summary.

Files changed: `webapp/index.html`, `webapp/comparison.js`, `webapp/floor.js`,
`webapp/styles.css`, `tests/Test-ChartGuides.js`, and `PROGRESS.md`.

Chart guide, comparison and interpolation JavaScript checks passed in the
available JavaScript runtime. The local site check and `git diff --check` passed.
The `node` command is unavailable in the PowerShell PATH. Visual layout has
not been checked in a browser for this change.

Next recommended task: review the explanations in the local site.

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
