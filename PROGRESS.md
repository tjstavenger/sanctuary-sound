# Project Progress

## Current status

- [x] Source REW files added
- [x] Original floor plan added
- [x] Annotated floor plan added
- [x] Milestone 0: data audit
- [x] Milestone 1: validated data extraction and processing
- [ ] Milestone 2: first comparison website
- [ ] Milestone 3: frequency exploration and explanations
- [ ] Milestone 4: measured-point floor-plan view
- [ ] Milestone 5: interpolation
- [ ] Milestone 6: advanced analysis and refinements
- [ ] Milestone 7: GitHub Pages publication

Milestone 1 implementation is ready for review on
`milestone/1-validated-data`. Merge approval is still pending.

## Last completed task

Built a local pipeline from the audited REW text exports. It preserves
40 numbered SPL/phase curves and REW decay/clarity rows, source identities
and hashes. It verifies the complete frequency grid and calculates one
500–2000 Hz reference offset per session for relative shape comparisons.
The far-field measurement is excluded. Original MDAT files are unchanged.

## Files changed

- processing/Build-RewData.ps1 and processing/RewDataBuilder.cs
- data/processed/measurements.json, measurements.csv and decay-bands.csv
- tests/Test-ProcessedData.ps1 and tests/ProcessedDataChecks.cs
- docs/DATA_FORMAT.md
- processing/README.txt, tests/README.txt and data/processed/README.txt
- .gitattributes to preserve generated data line endings
- PROGRESS.md

## Validation performed

- Built all 40 measurements with 54,477 identical frequency bins each.
- Rebuilt twice and confirmed identical SHA-256 hashes for all three outputs.
- Export hashes use normalized UTF-8/LF text to remain stable across Git
  line-ending settings. MDAT hashes use original bytes.
- Independent test passed JSON syntax, identities, all SPL/phase samples
  against source exports, export hashes, selected RT columns for all rows,
  reference calculations and CSV row counts.

## Known issues / open questions

- Physical location mapping awaits user confirmation. Numbers are name
  identifiers and do not establish old/new pairs.
- Playback levels may differ between sessions. Normalized curves describe
  relative shape only.
- T60M is unavailable. Decay fit quality varies by band and needs review
  before display. REW calculations and acoustic conditions were not
  independently validated from impulse responses or graphs.
- No website or interpolation has been implemented.

## Next recommended task

Review the Milestone 1 branch and pull request before starting Milestone 2.
After merge approval, begin the simple local comparison website using the
processed dataset.
