# Project Progress

This file is the handoff point between AI Coding Agent sessions. Update it at the end of every task.

## Current status
- [ ] Source REW files added
- [ ] Original floor plan added
- [ ] Annotated floor plan added
- [ ] Milestone 0: data audit
- [ ] Milestone 1: validated data extraction and processing
- [ ] Milestone 2: first comparison website
- [ ] Milestone 3: frequency exploration and explanations
- [ ] Milestone 4: measured-point floor-plan view
- [ ] Milestone 5: interpolation
- [ ] Milestone 6: advanced analysis and refinements
- [ ] Milestone 7: GitHub Pages publication

## Last completed task
Recorded user decisions on publishing, normalization, location mapping, frequency processing, subdirectory testing, and accessibility in docs/IMPLEMENTATION_PLAN.md.

## Files changed
docs/IMPLEMENTATION_PLAN.md, PROGRESS.md.

## Validation performed
Confirmed the decisions are recorded in the implementation plan. No website or data processing was implemented.
## Known issues / open questions
- Actual `.mdat` contents and extractable fields have not yet been audited in this project.
- Confirm whether individual SPL, Clarity, and RT60 data are available for all intended measurements.
- Determine whether REW's stored measurement data includes reliable calibration/level metadata.
- Need to map each numbered measurement to its exact physical location using the user's written chair-location descriptions and annotated floor plan.
- Absolute playback/calibration level between sessions is unknown.

## Next recommended task
Add the source files, then begin Milestone 0 in `docs/IMPLEMENTATION_PLAN.md`.
