# Project Progress

## Current status

- [x] Source REW files added
- [x] Original floor plan added
- [x] Annotated floor plan added
- [ ] Milestone 0: data audit (REW cross-check pending)
- [ ] Milestone 1: validated data extraction and processing
- [ ] Milestone 2: first comparison website
- [ ] Milestone 3: frequency exploration and explanations
- [ ] Milestone 4: measured-point floor-plan view
- [ ] Milestone 5: interpolation
- [ ] Milestone 6: advanced analysis and refinements
- [ ] Milestone 7: GitHub Pages publication

## Last completed task

Started the source audit on the milestone branch. Recorded file hashes,
header observations, candidate measurement names, export options and gaps.
Original source files remain unchanged.

## Files changed

- processing/Inventory-Mdat.ps1
- docs/DATA_AUDIT.md
- PROGRESS.md

## Validation performed

Ran the inventory script successfully. It found 20 numbered name candidates
per session and the excluded new-session far-field candidate. Compared
reported hashes with independent PowerShell file hashes. No numeric REW
extraction has been validated.

## Known issues / open questions

- Candidate strings do not establish complete measurement objects or metrics.
- REW cross-check and a reference export are still needed.
- Playback level comparability and physical location mapping remain unresolved.

## Next recommended task

Confirm the measurement list in REW and validate one frequency-response text
export against its graph, recording settings and results in docs/DATA_AUDIT.md.
