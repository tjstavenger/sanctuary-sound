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

Next recommended task: after this PR merges, begin Stage 2,
`ux/label-historical-limits`, from the latest `main`.

## Current project context

The site remains a static local comparison explorer. Processed data and
methodology are documented in [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md) and
[docs/DATA_AUDIT.md](docs/DATA_AUDIT.md). Follow the staged review work in
[docs/REVIEW_REMEDIATION_PLAN.md](docs/REVIEW_REMEDIATION_PLAN.md); do not start
a later stage before its prerequisites merge and the user approves continuing.
