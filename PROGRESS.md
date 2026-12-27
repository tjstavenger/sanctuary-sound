# Project Progress

## Current status

- [x] Source REW files and floor plans added
- [x] Milestone 0: data audit
- [x] Milestone 1: validated data extraction and processing
- [x] Milestone 2: first comparison website (merged into main)
- [x] Milestone 3: frequency exploration and explanations, ready for review
- [ ] Milestone 4: measured-point floor-plan view
- [ ] Milestone 5: interpolation
- [ ] Milestone 6: advanced analysis and refinements
- [ ] Milestone 7: GitHub Pages publication

Milestone 3 is on `milestone/3-frequency-exploration`. Review and merge
approval are pending.

## Last completed task

Added optional bass, midrange and treble views to the frequency-response chart.
The full range remains the default. Range descriptions explain common listening
effects, and expandable sections explain speech frequency overlap, SPL, clarity
and decay. Links point to REW guides and an ASHA speech review.

## Files changed

- `webapp/index.html`, `webapp/styles.css`, `webapp/comparison.js`
- `tests/Test-Comparison.js`
- `docs/COMPARISON_WEBSITE.md`
- `PROGRESS.md`

## Validation performed

- Comparison calculation and range-selection tests passed in the available
  JavaScript runtime. The standalone Node.js command was unavailable locally.
- PowerShell comparison-data checks passed.
- PowerShell local subdirectory and download checks passed.
- Git whitespace checks passed.

## Known issues / open questions

- The three ranges are teaching categories. The optional custom range was
  omitted to keep the controls simple.
- Location mapping awaits user confirmation. Numbered positions are not
  assumed to be paired across sessions.
- Playback levels may differ. Normalized SPL describes relative shape.
- Chart bins and session averages hide fine detail and location variation.
- T20 fit screening is heuristic. REW acoustic calculations and room
  conditions have not been independently validated from impulse responses.
- T60M is unavailable. No floor-plan view or interpolation exists.
- Original MDAT files remain unchanged. Deployment is not configured.

## Next recommended task

Review Milestone 3 and approve its merge when ready. After merging, confirm
the physical measurement locations before starting the Milestone 4 map.
