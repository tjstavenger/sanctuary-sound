# Project Progress

## Current status

- [x] Source REW files and floor plans added
- [x] Milestone 0: data audit
- [x] Milestone 1: validated data extraction and processing
- [x] Milestone 2: first comparison website, ready for review
- [ ] Milestone 3: frequency exploration and explanations
- [ ] Milestone 4: measured-point floor-plan view
- [ ] Milestone 5: interpolation
- [ ] Milestone 6: advanced analysis and refinements
- [ ] Milestone 7: GitHub Pages publication

Milestone 2 is on `milestone/2-comparison-website`. Review and merge
approval are pending.

## Last completed task

Built a static local comparison page with separate left/right selection,
Old, New, Compare and Difference views, and frequency response, C50, C80
and screened T20 charts. Charts include text alternatives and a values
table. A reproducible build creates a compact display dataset from the
validated measurements. The site explains normalization and limitations.

## Files changed

- `webapp/index.html`, `styles.css`, `comparison.js`, `comparison-data.json`
- Removed the placeholder `webapp/README.txt`
- `processing/Build-ComparisonData.ps1`, `ComparisonBins.cs`,
  `Serve-Comparison.ps1`
- `tests/Test-Comparison.js`, `Test-ComparisonData.ps1`,
  `Test-LocalSite.ps1`
- `docs/COMPARISON_WEBSITE.md`, `README.md`, `.gitattributes`,
  `PROGRESS.md`

## Validation performed

- Rebuilt chart data and confirmed identical SHA-256 hashes.
- Data checks passed for sampled SPL bins, all displayed metric means,
  counts and missing values against processed measurements.
- JavaScript checks passed for all speakers, metrics, differences,
  missing values and shared scales using the available JavaScript runtime.
- Local server checks passed for the repository-style URL, scripts,
  styles, chart data, documentation and download links.
- Reviewed the rendered chart and Difference and T20 controls in Chrome
  using a temporary self-contained preview. The browser could not connect
  to the sandbox's local server, so live fetch was checked separately
  through the server response tests.

## Known issues / open questions

- Physical location mapping awaits user confirmation. Numbers do not
  establish paired old/new seats.
- Playback levels may differ. Normalized SPL describes relative shape.
- Chart bins and session averages hide fine detail and location variation.
- T20 fit screening is heuristic. REW acoustic calculations and room
  conditions have not been independently validated from impulse responses.
- T60M is unavailable. No floor-plan view or interpolation exists.
- Original MDAT files remain unchanged. Deployment is not configured.

## Next recommended task

Review and merge Milestone 2 after approval. Then begin the small
Milestone 3 frequency-explanation task when requested.
