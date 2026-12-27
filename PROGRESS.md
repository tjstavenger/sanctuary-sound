# Project Progress

## Current status

- [x] Source REW files added
- [x] Original floor plan added
- [x] Annotated floor plan added
- [x] Milestone 0: data audit (SPL and RT60 export formats checked)
- [ ] Milestone 1: validated data extraction and processing
- [ ] Milestone 2: first comparison website
- [ ] Milestone 3: frequency exploration and explanations
- [ ] Milestone 4: measured-point floor-plan view
- [ ] Milestone 5: interpolation
- [ ] Milestone 6: advanced analysis and refinements
- [ ] Milestone 7: GitHub Pages publication

## Last completed task

Validated the supplied REW frequency-response and RT60 text exports.
Updated paths for the SPL/RT60 folder organization. Original MDAT files
remain unchanged.

## Files changed

- processing/Inventory-Mdat.ps1
- processing/Test-RewExports.ps1
- processing/Test-RewRt60Exports.ps1
- source-data/rew/exports/
- docs/DATA_AUDIT.md
- PROGRESS.md

## Validation performed

Ran the inventory script successfully. It found 20 numbered name candidates
per session and the excluded new-session far-field candidate. Compared
reported hashes with independent PowerShell file hashes. Read all 41 REW text
SPL exports and checked numeric columns, frequency ordering, phase variation,
headers and expected names. Checked all 41 RT60 exports for names, columns,
band counts and numeric fields. Compared example values with the REW text.

## Known issues / open questions

- No binary numeric decoder or independent REW graph comparison was validated.
- T60M is zero throughout and unavailable. Decay fit quality needs review
  before displaying results. No independent impulse-response validation was done.
- Full frequency-grid equality has not yet been checked.
- Playback level comparability and physical location mapping remain unresolved.

## Next recommended task

After review and merge approval, begin Milestone 1 with a reproducible
frequency-response text importer and full frequency-grid checks.
