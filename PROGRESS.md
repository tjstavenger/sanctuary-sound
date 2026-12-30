# Project Progress

## Review-remediation Stage 1 — Remove withdrawn New session

Removed the prior New session's raw MDAT, SPL/RT60 exports, combined-sum
validation input, and derived prediction records from the current repository
tree. The former SPL export folder also contained duplicate copies of retained
December 29 exports; their file hashes matched the correctly located exports,
so those duplicates were removed without losing unique retake data.

The retained analysis set is January 3 Old and December 29 New: measured Left
and Right traces for both sessions, plus directly measured New L+R. The
historical combined prediction pipeline and its validation now produce Old
predictions only. Data and review documents no longer use results from the
withdrawn session.

Files changed: source MDAT/export inventory, REW export validators, processed
data checks, combined-validation and derived-data builders/tests, regenerated
processed/combined/floor datasets, README and source inventory guidance, data
audit/format and combined methodology docs, review reports, and this file.

Validation:

- SPL export inventory: passed for all retained measurement exports; the
  non-spatial vector average remains excluded.
- RT60 export inventory: passed for all retained measurement exports.
- REW processing build: passed for 50 measurements on the shared frequency
  grid; processed-data sample, metric, reference, and CSV checks passed.
- Old-pair validation, Old-only derived build, and combined explorer build
  passed. The public combined dataset contains Old predictions and measured
  New L+R responses.
- Comparison-data, floor-data, floor-band, and combined regression checks
  passed.
- Local subdirectory/download checks and the Pages build/link/source checks
  passed. The Node-based tests could not run because Node.js is unavailable.

Known limitations: source history is unchanged; removing files from the
current tree does not erase prior commits. The MDAT inventory remains a
candidate-name check, not a complete binary parser. January 3 limitations and
uncertainty in absolute cross-session playback levels remain.

The next task from that stage was Stage 2, which is completed below.

## Review-remediation Stage 2 — Label historical limits and L+R origins

Changed the chart and floor-plan defaults to measured Left. L+R controls and
chart legends now identify Old as a January 3, 2026 prediction and New as
directly measured on December 29, 2026. Difference labels include both dates.
Chart and map guidance identifies the Old session as historical and not
remeasurable or correctable, notes that playback/calibration may differ, and
avoids absolute loudness claims. Old Right and C50 views retain those caveats;
C50 guidance does not imply speech intelligibility. Combined-method
documentation now explicitly identifies predicted versus measured output
source labels and states that New L+R remains directly measured.

Files changed: `webapp/index.html`, `webapp/comparison.js`,
`webapp/combined.js`, `webapp/floor.js`,
`tests/Test-CombinedExplorer.js`, `tests/Test-CombinedExplorer.ps1`,
`tests/Test-CombinedFloor.js`, `tests/Test-Comparison.js`,
`docs/EXPLORER_GUIDE.md`, `docs/COMPARISON_WEBSITE.md`,
`docs/COMBINED_STAGE_2_DERIVED.md`, and this file.

Validation:

- `tests/Test-CombinedExplorer.ps1`: passed, including reproducible combined
  projection, defaults, dates, source labels, and historical/C50 guidance.
- `tests/Test-FloorData.ps1`: passed.
- `tests/Test-PagesBuild.ps1`: passed; two deterministic Pages builds and
  publication-link/source checks passed.
- Local browser interaction verified measured-Left defaults, dated difference
  labels, Old/New L+R origins, and Old Right/C50 caveats in chart and map
  guidance.
- `git diff --check`: passed.
- Node-based JavaScript tests were not run because Node.js is unavailable.

Known limitations: this stage changes presentation and documentation only; it
does not alter measurements or prediction eligibility. JavaScript unit test
files were updated but could not be executed without Node.js.

Next recommended task: after this PR merges and the user approves continuing,
begin Stage 3, `analysis/align-frequency-methods`, from the latest `main`.

## Current project context

The site remains a static local comparison explorer. Processed data and
methodology are documented in [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md) and
[docs/DATA_AUDIT.md](docs/DATA_AUDIT.md). Follow the staged review work in
[docs/REVIEW_REMEDIATION_PLAN.md](docs/REVIEW_REMEDIATION_PLAN.md); do not start
a later stage before its prerequisites merge and the user approves continuing.
