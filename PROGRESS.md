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

## Review-remediation Stage 3 — Align frequency-analysis methods

Aligned chart bins, floor-map frequency summaries, and historical L+R display
bins on one log-frequency weighted power-mean calculation. The chart now
covers 150 Hz through the measured upper endpoint (about 19,999.88 Hz), matching
the floor-map high-pass boundary. The shared 500–2,000 Hz session references
and equal weighting across measurement locations are unchanged. Floor-map
individual frequencies and range bands retain their existing widths but use
the shared interval and missing-value rules. Removed unused nearest-sample SPL
fields from `floor-data.json`; its displayed SPL values now come from the
smoothed floor-band dataset. Regenerated the affected comparison, combined,
and floor datasets. Documentation describes the calculation and does not
claim equivalence to REW smoothing.

Files changed: `processing/LogFrequencyAveraging.cs`,
`processing/ComparisonBins.cs`, `processing/FloorBands.cs`,
`processing/CombinedDerived.cs`, their build scripts, floor-data generation
and `webapp/floor.js`; `.gitattributes` for deterministic floor-data line
endings; focused calculation, projection, floor-data, and
interpolation tests; `webapp/comparison-data.json`,
`webapp/combined-data.json`, `webapp/floor-data.json`,
`data/derived/combined-stage-2.json`; `docs/COMPARISON_WEBSITE.md`,
`docs/COMBINED_STAGE_2_DERIVED.md`, `docs/ACOUSTIC_METHODOLOGY.md`,
`docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- Comparison-data, combined-derived, combined-explorer, floor-data,
  floor-band, and processed-data PowerShell checks passed.
- The floor-band check independently re-integrated the 1 kHz band from the
  retained December 29 L+R Point 5 REW export; regenerated comparison,
  combined, floor-band, and floor-data outputs were reproducible.
- Pages build, publication-link/source checks, and local subdirectory/download
  checks passed.
- Local browser smoke check confirmed the chart loads with its new range and
  the 1 kHz floor map displays ten measured points with 1/6-octave readouts.
- `git diff --check` passed.
- Node.js is not installed, so the repository's JavaScript unit tests could
  not run.

Known limitations: the project's 1/6-octave power average is not validated as
equivalent to REW's smoothing. The 150 Hz boundary is an analysis cutoff; the
microphone filter may affect data above it. Playback/calibration levels remain
uncertain across sessions.

## Review-remediation Stage 4 — Clarify comparison charts

Added visible dashed zero references to SPL, C50, and T20 Difference charts,
with metric-specific zero meanings and a centered zero scale when a Difference
selection has no available values. Difference guidance now explicitly says
New minus Old and describes the direction without making claims about absolute
loudness, intelligibility, or overall sound quality. Chart gaps are identified
as missing values or T20 fits screened out as unreliable, never as zero.

C50/T20 controls now explain that these metrics use the recorded REW
one-third-octave bands rather than the SPL frequency presets. They also explain
that Old L+R metrics cannot be predicted by the SPL pressure-sum calculation.
Frequency-axis tick labels include Hz/kHz units. A range note shows rounded
effective frequency-bin centers while preserving full-precision selection. It
distinguishes the Speech preset's nominal 250 Hz–8 kHz from its displayed
255 Hz–7.83 kHz centers.

Files changed: `webapp/comparison.js`, `webapp/index.html`,
`tests/Test-Comparison.js`, `docs/COMPARISON_WEBSITE.md`,
`docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- `tests/Test-PagesBuild.ps1`: passed deterministic build, publication-link,
  and source-file checks.
- Local browser checks verified the SPL, C50, and T20 Difference zero
  references and guidance; metric-specific unavailable/gap explanations;
  Speech endpoint labels; and the empty L+R Difference zero scale.
- Desktop (1280 px) and mobile (375 px) previews had no horizontal overflow.
- `git diff --check`: passed.
- `node tests/Test-Comparison.js` could not run because Node.js is not
  installed. Focused assertions were added to that test file.

Known limitations: JavaScript unit assertions were not run without Node.js.
The chart changes affect presentation only; measurement data and calculations
are unchanged.

## Review-remediation Stage 5 — Add a seating evenness summary

Added a floor-plan seat-to-seat range summary for the current speaker, session,
measurement, and frequency or range. It reports the minimum, maximum, and
max-minus-min span across valid values at actual seating locations 1–9, with
the number of available values out of nine. Missing values are excluded, not
zero-filled. The summary uses direct point values only; it excludes
interpolated and mirrored estimates. Point 10 is identified separately as a
measurement near the Tech alcove. Old L+R predictions are labeled, and
unsupported Old L+R C50/T20 selections explain why values are unavailable.
The UI, explorer guide, and methodology document units, normalization,
limitations, and the difference calculation.

Files changed: `webapp/floor.js`, `webapp/index.html`,
`tests/Test-SeatingScale.js`, `docs/COMPARISON_WEBSITE.md`,
`docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- `tests/Test-FloorData.ps1`: passed.
- `tests/Test-FloorBands.ps1`: passed, including REW export integration and
  reproducible band data.
- `tests/Test-PagesBuild.ps1`: passed deterministic builds, publication link,
  and source-file checks.
- Browser smoke checks covered Old and New Right, Difference, Old predicted
  L+R, directly measured New L+R, and unavailable Old L+R C50. Old Left's
  displayed range matched a manual calculation from the nine table values.
- Browser-executed calculation cases passed for a hand-checkable full set,
  missing values, and no available values; the synthetic Point 10 extreme was
  excluded.
- `git diff --check`: passed.
- The standalone JavaScript test could not run because Node.js is unavailable.

Known limitations: values and spans use the selected floor-map frequency/range
method and remain subject to the documented normalization, measurement, and
metric limitations. A span summarizes the selected sample only; it does not
establish sound quality or intelligibility.

## Review-remediation Stage 6 — Clarify floor-map semantics

Added a visible inline key that identifies measured circles, calculated or
difference squares, and outlined dashed mirrored diamonds. The symmetry
explanation now states that mirrored values come from the opposite speaker's
same-numbered measurement reflected across the plan centerline, not from a
measurement on the opposite side of the room. Point 10 is labeled on the map
and in its accessible readout as the Tech alcove area and a non-seating
location; guidance states it is excluded from seating-area colors and the
seat-to-seat summary. Existing keyboard selection for numbered measurements
is preserved.

Files changed: `webapp/index.html`, `webapp/floor.js`,
`webapp/styles.css`, `tests/Test-SymmetricHeatmap.js`,
`tests/Test-SeatingScale.js`, `docs/COMPARISON_WEBSITE.md`,
`docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- `tests/Test-FloorData.ps1` and `tests/Test-PagesBuild.ps1`: passed.
- Browser checks verified marker-key text, mirrored-source guidance, double
  mirrored outlines, measured circles, calculated/difference squares, keyboard
  activation and the Point 10 accessible label.
- Desktop (1280 px) and mobile (375 px) previews had no horizontal overflow;
  the marker key wraps on mobile. The map was visually checked at both sizes.
- `git diff --check`: passed.
- Node-based JavaScript tests could not run because Node.js is unavailable;
  focused assertions were added to the existing test files and the equivalent
  UI states were exercised in the browser.

Known limitations: mirrored values remain symmetry-assisted estimates and
depend on unverified acoustic symmetry; this stage clarifies their meaning
without changing estimate eligibility or calculations.

## Review-remediation Stage 7 — Fix controls and chart sizing

Kept native selects on one line with a fixed 42 px height, clipping long
selection text with an ellipsis while retaining the browser's native control
and keyboard behavior. Select controls can shrink within their responsive
control row. Deferred chart redraws from `ResizeObserver` to a coalesced
animation-frame callback so replacing the chart SVG does not synchronously
mutate the observed chart during observer delivery.

Files changed: `webapp/styles.css`, `webapp/comparison.js`, and this file.

Validation:

- Local browser preview checked at 320 px, 375 px, and 1280 px widths. Selects
  remained 42 px tall and single-line; the long speaker label fit or clipped
  within the available width. No horizontal overflow was observed.
- Native select keyboard navigation changed the speaker from Left to Right
  and back. The chart SVG width tracked its container through repeated
  desktop/mobile resizing.
- No browser console errors, including the reported `ResizeObserver` loop
  notification, occurred during the resize check.
- `tests/Test-PagesBuild.ps1` passed, including deterministic builds,
  publication-link, and source-file checks.
- `git diff --check` passed.
- `node tests/Test-Comparison.js` could not run because Node.js is unavailable.

Known limitations: JavaScript unit tests were not run because Node.js is not
installed. No measurement data or chart calculations were changed.

Next recommended task: Stage 8, `feature/readable-frequency-detail`.

## Review-remediation Stage 8 — Make frequency detail approachable

Added an optional 1/3-octave frequency-response table for the selected
speaker, view, and range. It rolls up the existing chart bins with
log-frequency weighted power means; Old/New Difference values are calculated
from the separately summarized session curves. Bands are available only when
their full frequency range is covered and every overlapping chart bin is
available. The existing chart-bin table remains available in a separate
technical-detail disclosure.

Expanded the within-sweep explanation: it describes frequency variation
within each sweep, how the ten locations are summarized by speaker and
session, and why spread is not a seat-to-seat comparison or a sound-quality
score. The sweep-spread detail is hidden for C50/T20 selections.

Files changed: `webapp/comparison.js`, `webapp/index.html`,
`webapp/styles.css`, `tests/Test-Comparison.js`,
`docs/COMPARISON_WEBSITE.md`, `docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- `tests/Test-ComparisonData.ps1`: passed; chart data remains reproducible.
- `tests/Test-PagesBuild.ps1`: passed deterministic builds,
  publication-link, and source-file checks.
- Browser checks verified the 20-band table, a representative weighted-power
  calculation, constant-valued bands, missing-bin behavior, range selection,
  New-minus-Old band values, L+R source labels, and hiding frequency details
  for C50. No browser errors or horizontal overflow at 375 px or 1280 px.
- `git diff --check` passed.
- `node tests/Test-Comparison.js` could not run because Node.js is unavailable;
  its new calculation cases were also exercised in the browser.

Known limitations: the compact values reaggregate the existing 180 chart
display bins; they are not direct REW measurements or a fresh calculation
from source samples. Only complete 1/3-octave bands from 200 Hz through 16 kHz
are shown.

Stage 9 is completed below.

## Review-remediation Stage 9 — Add metric-specific C50/T20 color cues

After proposal approval, kept SPL floor-map colors and Old/New chart series
colors unchanged. C50 and T20 floor-map colors now use a blue-neutral-red
diverging ramp. Their legends identify lower/higher C50 and shorter/longer T20
estimates; Difference labels identify direction relative to Old and mark zero
as no change. Plain-language text describes what each direction means and
states that neither direction is inherently better or worse. Numeric scale
values, marker shapes, and keyboard point selection remain available.

Files changed: `webapp/floor.js`, `webapp/index.html`, `webapp/styles.css`,
`tests/Test-MedianScale.js`, `tests/Test-ChartGuides.js`,
`docs/COMPARISON_WEBSITE.md`, `docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- `tests/Test-PagesBuild.ps1`: passed deterministic builds, publication-link,
  and source-file checks.
- Browser checks verified C50/T20 session and Difference labels, the neutral
  Difference center, explanatory limitations, unchanged SPL colors, and
  keyboard activation of a floor point. At 375 px and 1280 px, no horizontal
  overflow was observed; no browser errors occurred.
- Metric marker text contrast was checked at the blue, neutral, and red palette
  stops: 5.90:1, 13.66:1, and 6.87:1, respectively.
- Metric point-label contrast assertions and focused color/guide test cases
  were added, but the standalone JavaScript tests could not run because
  Node.js is unavailable.
- `git diff --check`: passed.

Known limitations: color-direction cues do not express preference or
intelligibility. The UI retains text and numeric labels as non-color cues; a
dedicated color-vision simulation tool was not available in this environment.

## Current project context

The site remains a static local comparison explorer. Processed data and
methodology are documented in [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md) and
[docs/DATA_AUDIT.md](docs/DATA_AUDIT.md). Follow the staged review work in
[docs/REVIEW_REMEDIATION_PLAN.md](docs/REVIEW_REMEDIATION_PLAN.md); do not start
a later stage before its prerequisites merge and the user approves continuing.

## Default to New and Speech

Changed the initial chart and floor-plan selections to New and Speech. The
chart now starts in New view with the 250 Hz–8 kHz Speech preset; the floor
plan starts in New session with the Speech range. Old and Full Spectrum
controls remain available, and no measurements or calculations changed.

Files changed: `webapp/index.html`, `tests/Test-CombinedExplorer.js`,
`tests/Test-CombinedFloor.js`, `tests/Test-CombinedExplorer.ps1`,
`docs/EXPLORER_GUIDE.md`, and this file.

Validation:

- `Test-CombinedExplorer.ps1`: passed, including New/Speech default assertions.
- `Test-PagesBuild.ps1`: passed deterministic build, publication-link, and
  source-file checks.
- Browser reload confirmed New and Speech are selected for both the chart and
  floor plan.
- `git diff --check`: passed.
- Standalone JavaScript tests were updated but could not run because Node.js
  is not installed.

Known limitations: no measurement or calculation behavior changed. The
standalone Node-based assertion suites remain unexecuted in this environment.

## Engineer and volunteer review confirmation

Confirmed that the engineer and volunteer review findings in
`docs/ENGINEER_ANALYSIS_REVIEW.md` and `docs/VOLUNTEER_UX_REVIEW.md` are
represented by the completed Stage 1-9 remediation work:

- The withdrawn prior New session has been removed and guarded against
  accidental reintroduction.
- Historical Old limits and measured-versus-predicted L+R origins are visible
  in chart, floor, and methodology copy.
- Chart, floor, and combined frequency calculations use the documented shared
  policy and ranges.
- Difference charts have visible zero references and accurate New-minus-Old
  explanations; C50/T20 gaps and unsupported combinations are identified.
- Seating evenness uses locations 1-9 only, excludes Point 10, and excludes
  interpolated and mirrored estimates.
- Measured, calculated/difference, and mirrored floor markers are identified
  and Point 10 is labeled as the Tech alcove outside seating.
- Native controls remain stable and the chart handles responsive resizing
  without the reported `ResizeObserver` loop.
- 1/3-octave summaries retain the technical chart-bin disclosure and explain
  within-sweep spread separately from seat-to-seat variation.
- C50/T20 map direction cues are metric-specific, explained in text, and do
  not imply preference or intelligibility.
- The current default is New, Speech, with the measured Left speaker selected.

Validation for this confirmation:

- All available PowerShell processed-data, comparison, combined, floor-data,
  floor-band, Pages-build, and local-site checks passed in fresh processes.
- `git diff --check` passed.
- A local browser check confirmed New/Speech defaults, no horizontal overflow
  at 375 px and 1280 px, dated Difference labels and New-minus-Old copy, C50
  guidance and direction cues, the seat-range summary, and Point 10 semantics.

Residual limitation: standalone JavaScript unit suites remain unexecuted
because Node.js is not installed in this environment. Their focused assertions
were retained, and the equivalent browser and PowerShell checks passed.

## Individual measurement chart selection

Added a Location selector alongside the existing Left/Right/L+R speaker
selection. All locations (average) preserves the ten-location summaries;
locations 1–10 show individual frequency-response curves binned directly from
each measurement's raw REW export. The same-location Difference view is
available for Old and New based on the project owner's confirmation that the
numbered points match physically. Old L+R remains a per-location prediction
from the Old Left and Right pressures and phases; New L+R remains the average
of its direct measurements. C50 and T20 continue to show ten-location
summaries.

Files changed: `webapp/index.html`, `webapp/comparison.js`,
`webapp/combined.js`, regenerated `webapp/comparison-data.json`,
`processing/Build-ComparisonData.ps1`, focused comparison/combined tests,
`docs/COMPARISON_WEBSITE.md`, `docs/EXPLORER_GUIDE.md`,
`docs/DATA_FORMAT.md`, `docs/DATA_AUDIT.md`, and this file.

Validation:

- Comparison data rebuilt successfully; `Test-ComparisonData.ps1` passed,
  checking all 50 individual curves against raw exports and all averaged bins.
- `Test-Comparison.js` and `Test-CombinedExplorer.js` passed.
- `Test-CombinedExplorer.ps1` passed.
- `Test-PagesBuild.ps1` passed deterministic-build, link and source checks.
- Browser interaction verified the average default, per-location Left
  Difference, per-location predicted/measured L+R Difference, and hiding the
  location selector for C50.
- `git diff --check` passed.

Known limitations: individual display bins use the documented chart method,
not REW's built-in smoothing. C50/T20 remain ten-location summaries. Curves
show normalized relative response and do not establish absolute loudness.

Next: review the feature PR before merge.

## Align SPL chart frequency choices

Aligned the SPL "Compare the measurements" chart's Frequency or range control
with the floor plan. It now offers the same individual frequencies (500, 1,000,
2,000, 4,000, and 8,000 Hz) and range bands (Bass, Midrange, Treble, Speech,
and Full range). Individual selections use 1/6-octave bounds around each
center; range selections retain the documented 150 Hz lower boundary and
approximate 19,999.88 Hz upper boundary.

Files changed: `webapp/index.html`, `webapp/comparison.js`,
`tests/Test-Comparison.js`, `tests/Test-FloorBands.js`,
`docs/COMPARISON_WEBSITE.md`, and this file.

Validation:

- `node tests/Test-Comparison.js`: passed.
- `node tests/Test-FloorBands.js`: passed.
- `node tests/Test-CombinedExplorer.js`: passed.
- `git diff --check`: passed.

Known limitations: the individual chart options restrict chart display bins
to the documented 1/6-octave window; they do not replace direct floor-map
1/6-octave power averages or add synthesized source samples.
