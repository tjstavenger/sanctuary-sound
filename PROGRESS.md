# Project Progress

## Engineering and volunteer review remediation plan

Added `docs/REVIEW_REMEDIATION_PLAN.md` with nine reviewable implementation
stages, dependencies, and copy-ready prompts for separate chat sessions,
branches, and pull requests. Stage 1 removes the December 26 session from the
current repository tree and analysis outputs rather than screening its
measurements; a regular PR will not erase the data from Git history. The plan
keeps January 3 historical limitations and the measured-versus-predicted L+R
distinction explicit.

Files changed: `docs/REVIEW_REMEDIATION_PLAN.md`, `PROGRESS.md`.

Validation: `git diff --check` passed. Documentation-only change; no
application or data behavior was changed.

Known limitation: implementation stages must wait for review and merge of PR
#35, then each start from the latest merged `main`.

Next recommended task: review the plan in PR #35; after approval and merge,
start Stage 1 in a new session.

## Review findings disposition and reprioritized backlog

## December 29 P0 retake checks

The operator confirmed the December 29 routing used to eliminate the earlier
contamination: REW input on Qu 5&6, the measurement microphone as the only mono
signal sent to both, REW playback on Qu 1&2, and the earlier room microphone
muted. This confirmed routing, together with the retake export checks, is
adequate to address the December 29 crosstalk concern in this repository. Direct
`.mdat` waveform review is optional corroboration rather than a current blocker.

Checked the remeasured December 29 data against the engineering-review P0
questions.

Right-channel evidence: all ten December 29 `R` RT60 exports showed a peak
value range of `0.000944–0.004243` (13.050 dB peak span), with 9 of 10 peaks at
index `48000`; peak amplitude did not reproduce the December 26
`0.016175–0.016182` plateau. Twelve-to-20 kHz SPL location averages showed
normal, meaningful location variation (`R-L` ranged from `-17.60 dB` to
`+14.85 dB` across the ten points).

T20 evidence: no December 29 left, right or L+R RT60 export contained a T20
value below `0.2 s`. The minimum T20 across the ten December 29 right-channel
locations was `0.370 s`. This addresses the ring-outlier concern for the
retake, while December 26 retains the historical 13-value ring-artifact caveat.

No impulse-response `.mdat` waveform review was possible from the text exports
alone. The December 29 conclusion is therefore an export-based quantitative
check, not a replacement for direct REW waveform or mixer-routing inspection.

Validation: rebuilt and checked comparison data with
`processing\Build-ComparisonData.ps1`; `tests\Test-ComparisonData.ps1` passed.
The December 29 right-channel and T20 analysis was a read-only export check.
No source `.mdat` or export file was changed.

Marked the engineering and volunteer review findings in
`docs/ENGINEER_ANALYSIS_REVIEW.md` and `docs/VOLUNTEER_UX_REVIEW.md` as
Addressed, Partial, or Open.

Addressed findings include zero-centered/fixed ±3 dB response Difference maps,
fixed relative-response scales, seating-only map calculations, the 150 Hz floor
high-pass boundary, C50 0 dB chart line, and the Speech range preset. Partial
items include right-channel and `L+R` evidence, chart/map averaging consistency,
HPF/range alignment, Point 10 labeling and spread explanations.

The remaining P0 work is now defined more precisely: contain January 3
historical old-speaker limitations and physically screen the December 26
ring-artifact values. January 3 cannot be remeasured; December 29 is addressed
for right-channel crosstalk and T20 quality. Next is P1 chart/map consistency
and comprehension (zero lines, evenness summary, plain guidance, dropdown/Hz/
layout fixes), followed by P2 smoothing/table and semantic color refinements.

Files changed: `docs/ENGINEER_ANALYSIS_REVIEW.md`,
`docs/VOLUNTEER_UX_REVIEW.md`, `PROGRESS.md`.

Validation: read-only code/data cross-check of scale, averaging, T20,
prediction, layout and copy implementations; `git diff --check` passed.
No product behavior or source measurements were changed.

## Engineering and volunteer UX review (docs only)

Completed an independent audio-engineering audit and volunteer sound-tech
usability review of `main` (`ea71cf3`). Reported all findings as Markdown
documents on `docs/engineering-and-ux-review` with no code or data changes.

Files added: `docs/ENGINEER_ANALYSIS_REVIEW.md`, `docs/VOLUNTEER_UX_REVIEW.md`.
Files updated: `PROGRESS.md`.

Key findings: strong forensic evidence of `R`-channel electrical bleed
(severe in `new`, weaker in `old`); 13 filter-ringing `new-R` `T20` artifacts
(`0.002–0.018 s`) passing `|r| >= 0.95` and skewing `New R` T20 down by
0.10–0.20 s; floor-plan `New − old` Difference maps centering yellow (`0.0 dB`)
on the median instead of true zero; arithmetic dB vs. power-averaging bias
between chart and floor map; `< 1 dB` rainbow exaggeration; Point 10 inclusion
mismatch; HPF asymmetry below 150 Hz; and UI polish issues (wrapped `<select>`
chevrons, missing `0` lines on non-C50 difference charts, missing Hz units,
`ResizeObserver` console error).

Validation: cross-checked raw REW SPL/RT60 exports against processed and
webapp JSON via read-only PowerShell/C# checks, visually inspected the live
local preview at desktop (`1280×900`) and mobile (`390×844`) viewports, and
verified no source, processing, test, or webapp code files were modified.

Next recommended task: review the PR findings and inspect the `new R` and
`old R` impulse responses inside REW before deciding on implementation tasks.
## Verify zero-centered Difference map colors

Verified the reported issue against the current branch and live local page.
Difference maps already use a zero-centered scale: the live C50 / Left /
1,000 Hz view showed a symmetric -7.0 to +7.0 dB legend with 0.0 dB at
yellow. The live dataset's point values do not match the values in the report,
so the reported all-positive case could not be reproduced from the current
data.

Added a regression case using the reported all-positive values. It checks
zero-centered bounds and labels, yellow at zero, and ensures no positive
difference is assigned the negative endpoint color. No scale logic change was
needed.

Files changed: tests/Test-MedianScale.js and PROGRESS.md.

Validation: the live browser's production scale functions were exercised with
the reported all-positive values; they returned a -5.6 / 0.0 / +5.6 dB
legend and warm-side colors for every positive value. The actual C50 / Left /
1,000 Hz map showed a -7.0 / 0.0 / +7.0 dB legend and values including both
negative and positive differences. `git diff --check` passed. The Node test
command could not run because Node.js is not installed in this environment.

Known limitations: the live checked-in data differs from the values quoted in
the independent review.

Next recommended task: compare the reported values against the data version
and build used during that review.

## Evaluate a narrower response color window

Counted values beyond +/-2 dB in every available response selection. In the
60 old/new response maps, 36 of 540 seating-point values exceed +/-2 dB, across
24 maps; the affected seating locations are 1, 2, 3, 4, 5, 6 and 9. In the
30 New-minus-Old maps, 90 of 270 seating-point differences exceed +/-2 dB,
across 24 maps, and all nine seating locations exceed the limit in at least
one selection. Point 10, outside the seating areas, also exceeds +/-2 dB in
14 session maps and 13 Difference maps.

Recommendation: keep +/-3 dB as the shared response and Difference window.
Using +/-2 would clip one-third of seating-point New-minus-Old values; it is
an option for stronger contrast only if that additional clipping is intended.

Files changed: PROGRESS.md.

Validation: counts calculated from all five response bands and five smoothed
frequencies in webapp/floor-bands.json; exact out-of-range locations checked.

Known limitations: point 10 is reported separately because it is visible but
does not contribute to the seating color scale.

Next recommended task: confirm whether to keep the shared +/-3 dB window.

## Stabilize floor response color scale

Relative-response maps now use a fixed +/-3 dB scale from the seating median,
and response Difference maps use fixed +/-3 dB bounds around zero. Colors are
comparable across response sessions, speakers and frequencies/ranges; values
outside the range are clipped and identified in point readouts. Clarity and
decay maps retain their existing selection-specific scales.

Files changed: webapp/floor.js, tests/Test-MedianScale.js,
docs/COMPARISON_WEBSITE.md, docs/EXPLORER_GUIDE.md and PROGRESS.md.

The current data spans up to 7.0 dB between seating locations, with a maximum
4.8 dB deviation from a selection median; the largest New-minus-Old response
difference is 5.2 dB. Therefore some response points use clipped endpoint
colors at the selected +/-3 dB window.

Validation: the deterministic Pages build and link checks passed. Browser
checks verified the +/-3 dB response and Difference legends and confirmed
that out-of-range response and difference values are flagged in point labels.
The Node-based JavaScript test could not run because Node.js is not installed
in this environment.

Known limitations: values outside the fixed response range are shown at an
endpoint color; the interface labels this clipping and keeps numeric readouts.

Next recommended task: review and merge this focused UI change.

## Clarify floor-map hover values

Heatmap hovers now show only the signed dB offset from the selected median,
without displaying normalized dB values or color-range annotations. Non-dB
hover values are unchanged. Selected-point readouts still show the measured
value and its offset.

Files changed: webapp/floor.js, tests/Test-MedianScale.js,
docs/EXPLORER_GUIDE.md and PROGRESS.md.

Validation: all JavaScript tests, reproducible Pages build and link checks,
and Git whitespace checks passed.

Known limitations: none specific to this change.

Next recommended task: review and merge this focused UI change before starting
other work.

## Clarify floor-map point colors

Point hovers, selected-point readouts and accessible labels now show dB values
alongside their offset from the median used by the legend. Values beyond the
displayed color range are explicitly labeled. For New / Left / Full range,
locations 9 and 10 are both near the low end: 0.2 dB is about -1.6 and -1.5 dB
from the seating median, respectively, so their blue shades are expected.

Files changed: webapp/floor.js, tests/Test-MedianScale.js,
docs/EXPLORER_GUIDE.md and PROGRESS.md.

Validation: the Full-range values and marker fills for New / Left / points 9
and 10 were verified in the local browser. The focused real-data regression,
all JavaScript tests, reproducible Pages build and link checks, and Git
whitespace check passed.

## Zero-centered floor differences

Corrected New − Old floor-map scaling so differences are centered on zero
instead of the median difference. Zero is yellow, negative differences are
blue and positive differences are red. Old, New and median-relative session
views remain unchanged.

Files changed: webapp/floor.js, tests/Test-MedianScale.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: focused median/difference scale test and complete JavaScript suite
passed after the change.

## Confirmed December 29 measurement locations

Updated the floor-plan mapping so all ten December 29 measurement locations
are confirmed as the exact same physical locations used in the previous
session. The operator also confirmed use of the exact same equipment. New −
Old is now enabled in the floor-map session selector, and the provisional
December 29 location warning has been removed.

Files changed: webapp/floor-locations.json, webapp/index.html,
processing/RewDataBuilder.cs, tests/Test-FloorData.ps1,
tests/Test-CombinedFloor.js, docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: comparison data, floor data, floor bands, local site, Pages build,
link checks, combined-floor JavaScript and all JavaScript test files passed.
Git whitespace checks passed.

Known limitation: location confirmation establishes that numbered measurements
are from the same physical positions; it does not add survey precision or
remove the established limits of interpolation and relative SPL normalization.

## Speech frequency response preset

Added Speech (250 Hz–8 kHz) to the response chart and floor-map range
selectors. Full Spectrum remains the default. The chart selects existing
display bins and the map uses the existing log-frequency power mean and
L+R approval gate. This preset does not measure intelligibility or STI.

Files changed: webapp/index.html, webapp/comparison.js, webapp/floor-bands.json,
processing/FloorBands.cs, tests/Test-Comparison.js, tests/Test-FloorBands.js,
tests/Test-FloorBands.ps1, docs/COMPARISON_WEBSITE.md, docs/EXPLORER_GUIDE.md
and PROGRESS.md.

Validation: all JavaScript checks, floor-band calculation and reproducibility
checks, local-site checks, Pages build and link checks, and Git whitespace
checks passed. Browser interaction was not verified.

Next recommended task: review the Speech selection in the local preview.

## Median-relative heatmap legend labels

Changed dB color legends to show offsets from the selected seating median.
Yellow reads 0.0 dB and the endpoints show signed offsets. Point readouts,
color calculations and seconds-based decay legends remain unchanged.

Files changed: webapp/floor.js, tests/Test-MedianScale.js,
docs/COMPARISON_WEBSITE.md, docs/EXPLORER_GUIDE.md and PROGRESS.md.

Validation: median scale, seating scale, floor band and combined floor
JavaScript checks passed in the available Node runtime. Git whitespace checks
passed. Browser layout has not been visually verified.

Next recommended task: review the updated legend in the local preview.

## Selection-relative heatmap and 1/6-octave averages

Individual-frequency relative-response maps now use log-frequency-weighted
1/6-octave power averages. L+R uses complex sums before averaging and requires
approval across the whole band. Each selection uses its own seating minimum,
median and maximum for blue, yellow and red. Values retain session normalization
and are no longer offset by a shared seating median.

Files changed: processing/FloorBands.cs, webapp/floor-bands.json, webapp/floor.js,
tests/Test-FloorBands.js, tests/Test-FloorBands.ps1, tests/Test-MedianScale.js,
tests/Test-SeatingScale.js, docs/COMPARISON_WEBSITE.md,
docs/EXPLORER_GUIDE.md and PROGRESS.md.

Validation: all 10 JavaScript checks, floor-band reproducibility and approval
checks, local site checks, Pages build and links, and Git whitespace checks
passed. The location 5 average was independently checked against its REW export.

Limitations: power averaging approximates REW smoothing and has not been
compared with a REW 1/6-octave export. Colors cannot establish absolute level
differences between selections. Next recommended task is to compare one
smoothed REW export with the map values.

## Heatmap microphone high-pass limit

Excluded samples below 150 Hz from Bass and Full range map summaries to account
for the microphone channel high-pass filter. Regenerated the band data and
updated the map labels and linked methodology and explorer guide. Raw data,
individual frequencies and session normalization remain unchanged.

Files changed: processing/FloorBands.cs, webapp/floor-bands.json,
webapp/index.html, docs/COMPARISON_WEBSITE.md, docs/EXPLORER_GUIDE.md,
tests/Test-FloorBands.ps1, tests/Test-FloorBands.js,
tests/Test-CombinedExplorer.js and PROGRESS.md.

Validation: all ten JavaScript checks, Pages build and link checks, floor-band calculation and reproducibility checks, local site
checks and Git whitespace checks passed. The cutoff is a practical boundary.
Filter roll-off can extend above 150 Hz. Next recommended task is to review
the updated map in the published explorer.


## Seating-only heatmap calculations

Restricted heatmap scales and spatial estimates to measurements inside the
four outlined seating areas. Location 10 remains visible as a marker and in
the values table. In-seat extremes still contribute to the scale and surface.
Mirrored estimates must originate and land within seating areas.

Files changed: webapp/floor.js, tests/Test-SeatingScale.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: all ten JavaScript checks, local site checks, Pages build and link
checks passed. Git whitespace checks passed.

Limitations: seating outlines are approximate plan annotations. Browser
interaction was not verified. Estimated values remain uncertain outside the
boundary of the included seating measurements.

Next recommended task: visually review the seating-only map in the local preview.

## Chart and floor-plan value hovers

Added a floating readout for the nearest displayed chart bin. Compare shows
Old and New together. Chart values can also be explored with arrow keys.
Floor markers show their values on hover and focus. Seating areas show the
spatial estimate, with extrapolation and mirrored estimates labeled separately.
Centered response values are relative to the shared median.

Files changed: webapp/hover.js, webapp/comparison.js, webapp/floor.js,
webapp/interpolation.js, webapp/index.html, webapp/styles.css,
processing/Build-Pages.ps1, tests/Test-LocalSite.ps1, tests/Test-ValueHovers.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: all nine JavaScript checks passed in the available Node runtime.
Local site, Pages build and link checks passed. Git whitespace checks passed.
Browser interaction and visual layout were not verified.

Limitations: chart readouts use displayed bins. The map readout estimates at
the pointer position, while heatmap colors use 10-pixel cells. Spatial estimates
remain uncertain, especially outside the sample boundary.

Next recommended task: review hover and touch behavior in the local preview.

## Simplify the explorer interface

Moved detailed reading guidance and source navigation to a GitHub-rendered
Markdown guide. The explorer now keeps its controls, visuals, legends,
short descriptions and links to further reading. Removed repeated explanations
and retained brief warnings about predictions and spatial estimates.

Files changed: webapp/index.html, webapp/comparison.js, webapp/floor.js,
webapp/styles.css, docs/EXPLORER_GUIDE.md, tests/Test-ChartGuides.js and
PROGRESS.md.

Validation: local site and Pages build checks passed. JavaScript chart and
spatial checks passed after retaining the calculated-prediction label.
Git whitespace checks passed.

Limitations: guide links point to the repository's main branch and become
available after merge. Browser layout was not visually verified.

Next recommended task: review the published explorer on a small screen.

## C50 and comparison chart scales

Removed C80 from the chart and floor-map controls and their explanations.
Original measurements and generated data remain unchanged. Comparison charts
now fit the displayed values with padded, rounded vertical ticks. C50 includes
a dashed 0 dB line for equal early and late energy. In Difference view, zero
means no change in C50.

Files changed: webapp/comparison.js, webapp/floor.js, webapp/index.html,
webapp/styles.css, tests/Test-Comparison.js, tests/Test-ChartGuides.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: comparison, chart guide, combined explorer, combined floor,
interpolation, floor bands, median scale and symmetry JavaScript checks passed
in the available Node runtime. Local site and Pages build checks passed.
Git whitespace checks passed.

Limitations: browser layout has not been visually verified. C50 includes
early reflections as well as direct sound. Vertical scales can change when
the selection changes.

Next recommended task: review the C50 zero line and chart readability on a
small screen.

## Median-centered SPL heatmap

Centered the SPL heatmap on the pooled Old/New median for the selected speaker
and frequency or band. Both sessions share symmetric bounds covering all
available location values. Point labels and the legend show dB from the median.
Mirrored and interpolated estimates do not influence the scale. Difference and
other metric scales are unchanged.

Files changed: webapp/floor.js, tests/Test-MedianScale.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: median scale, interpolation, symmetry, combined floor, floor band,
chart guide, comparison and combined explorer JavaScript checks passed in the
available JavaScript runtime. Floor data, floor bands, local site and Pages
build checks passed. Git whitespace check passed.

Limitations: the median describes available locations, and a hot spot can still
stretch the scale. Colors cannot be compared directly after changing speaker or
frequency. Browser interaction was not verified.

Next recommended task: review the centered legend and point labels in the
published map.

## Optional room symmetry for heatmaps

Added a default-off room symmetry option to the estimated heatmap. It reflects
the opposite speaker's values across the assumed plan centerline. L+R values
are reflected as L+R. Dashed diamonds and table entries identify inferred
samples. Actual values take priority at identical coordinates. Measured-points
mode disables the option.

Files changed: webapp/floor-locations.json, webapp/floor.js, webapp/index.html,
tests/Test-SymmetricHeatmap.js, docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: symmetry, interpolation, combined floor, floor band, chart guide,
comparison and combined explorer JavaScript checks passed in the available
JavaScript runtime. Floor data, local site and Pages build checks passed.
The standalone node command is unavailable in PowerShell.

Limitations: the axis is assumed from plotted speaker positions and has not
been surveyed. Acoustic symmetry, especially for L+R interference, is unverified.
Browser interaction and visual layout remain unverified.

Next recommended task: review the symmetry toggle and markers in the local
preview, including whether the assumed centerline matches the sanctuary.

## Enable floor-map session differences

Recorded the operator's confirmation that the same numbered measurement
locations match across Old and New to the accuracy needed for this application.
The complete mapping enables New − Old in the floor-map session selector.
Differences remain relative for frequency response and require values in both
sessions. Interpolated surfaces remain estimates.

Files changed: webapp/floor-locations.json, tests/Test-CombinedFloor.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: combined floor JavaScript checks passed, including real location
and band differences. Local site and Pages build checks passed.
Known limit: location matching relies on operator confirmation. Browser
interaction was not checked. Next recommended task: review New − Old in the
local preview.

The Pages validation initially failed because Test-FloorData.ps1 still
required unconfirmed placement. Updated it to check confirmed mapping status,
evidence and complete unique mapping columns. The floor data check passed.

## Clarify measurement locations

Updated the map labels and guides to identify the numbered points as actual
measurement locations. Removed proposal and placement-preview wording.
Cross-session matching remains separately gated on documented confirmation.

Files changed: webapp/index.html, webapp/floor.js,
docs/COMPARISON_WEBSITE.md, tests/Test-ChartGuides.js and PROGRESS.md.

Validation: chart guide and combined floor JavaScript checks passed in the
available Node runtime. Git whitespace checks passed. The standalone node
command was unavailable in PowerShell. Browser layout was not checked.

Next recommended task: review the map wording in the local preview.
## Default to the estimated heatmap

The floor map now opens in Estimated heatmap mode. Measured points remains
available in the display selector. Existing estimation and uncertainty labels
are unchanged.

Files changed: webapp/index.html, tests/Test-CombinedExplorer.js,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: combined explorer, interpolation and floor band JavaScript checks
passed in the available Node runtime. Local site and Git whitespace checks
passed. The standalone node command was unavailable in PowerShell.

Known limits: spatial estimates remain uncertain, especially beyond measured
locations. Browser interaction was not checked.
Next recommended task: review the default map in the local preview.

## Put visualizations before their guides

Removed the per-bin prediction coverage notice. Moved the L+R explanation,
chart guide and map guide below their respective visualizations. The chart
and floor map now follow their controls.

Files changed: webapp/index.html, webapp/comparison.js,
tests/Test-ChartGuides.js and PROGRESS.md.

Validation: chart guide ordering, comparison and combined explorer JavaScript
checks passed. Local site and Pages build checks passed.
Browser layout was not verified.
Next recommended task: review the layout in the local preview.

## Fix L+R estimated band heatmaps

Rebuilt the checked-in floor band summaries using the current validated
prediction approvals. The previous file still contained null L+R bands from
before those approvals, leaving the map without values for interpolation.
Updated regression tests to verify all current bands have values and enough
non-collinear locations, and to check reproducibility with the approval gate.
Updated the combined floor test's selector assertion for the current controls.

Files changed: webapp/floor-bands.json, tests/Test-FloorBands.js,
tests/Test-FloorBands.ps1, tests/Test-CombinedFloor.js and PROGRESS.md.

Validation: floor band calculation and reproducibility checks, JavaScript floor
band, combined floor and interpolation checks, local site checks and Pages
build checks passed.

Limitations: L+R remains a modeled prediction and spatial estimates remain
uncertain. Browser interaction and the published site were not verified.
Next recommended task: verify the full-spectrum L+R estimated map in the local
preview.

## Chart and map defaults

Set the chart and floor map to L+R predicted and Full Spectrum on load.
The map display mode remains Measured points until Estimated heatmap is selected.

Files changed: webapp/index.html, tests/Test-CombinedExplorer.js and PROGRESS.md.
Validation: chart and map default assertions and floor band checks passed.
Next recommended task: review the defaults in the local site.

## Combined speaker measurement review

The operator accepted the 1.821 dB and 1.806 dB localized peaks and authorized
using the two representative REW sums to check the calculation for all pairs.
All 20 pairs now have modeled L+R predictions within the shared comparison
range. Only location 1 in each session was compared directly with REW.
Other pairs have source identity, hash and frequency-grid checks.

Files changed: processing/CombinedValidation.cs, processing/CombinedDerived.cs,
processing/Validate-CombinedPairs.ps1, data/validation/combined-review.json,
data/validation/combined-stage-1.json, data/derived/combined-stage-2.json,
webapp/combined-data.json, webapp/index.html, tests/Test-CombinedValidation.ps1,
tests/Test-CombinedDerived.ps1, tests/Test-CombinedExplorer.ps1, README.md,
docs/COMBINED_STAGE_1_VALIDATION.md, docs/COMBINED_STAGE_2_DERIVED.md,
docs/COMBINED_SPEAKER_PLAN.md,
docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: audit, derived build and public projection completed with 20 pairs.
Combined validation, derived and projection tests, floor band tests, local
site checks, Pages build and link checks, six JavaScript tests and Git
whitespace checks passed. Browser interaction was not checked.

Known limits: individual REW comparisons exist only for the two reference
pairs. Physical floor matching remains unconfirmed. Predictions assume coherent
mono playback and unchanged timing, gain and polarity.

Next recommended task: review the L+R views in the local site.

## Combined speaker Stage 5: frequency range maps

Added bass, midrange, treble and full range selections to the floor map.
Summaries use log frequency weighted linear power at each location before
spatial estimation. The legend shows relative band level, and the controls
show effective frequency limits. Individual frequency and REW metric views
remain available. L+R requires approval for the whole band; spatial
differences still require confirmed physical matches.

Files changed: processing/FloorBands.cs, processing/Build-FloorBands.ps1,
webapp/floor-bands.json, webapp/floor.js, webapp/index.html,
processing/Build-Pages.ps1, tests/Test-FloorBands.ps1,
tests/Test-FloorBands.js, tests/Test-LocalSite.ps1, tests/Test-PagesBuild.ps1,
docs/COMPARISON_WEBSITE.md, .gitattributes and PROGRESS.md.

Validation: band calculation and reproducibility, floor data, spatial
JavaScript, local site, Pages build and Git whitespace checks passed.
A standalone Chrome preview showed the bass heatmap and legend. The local
HTTP preview could not be reached from Chrome. Keyboard and mobile layout
review remain outstanding.

Known limits: placement is provisional, no L+R pairs are approved, and
band values do not predict calibrated speech or music levels.
Next recommended task: review Stage 5 in the PR, including keyboard and
mobile behavior. Await merge approval.

## Combined speaker Stage 4 — spatial views

Added predicted L+R to the floor plan using the approved public projection.
Calculated points use squares and measured values use circles. Optional
interpolation is labeled as an estimate, with an additional warning about
rapid L+R interference changes. Combined clarity and decay remain unavailable.
Spatial differences require a complete, documented physical mapping. The
current mapping is unconfirmed and no L+R pairs are approved.

Files changed: webapp/floor.js, webapp/index.html, webapp/styles.css,
webapp/floor-locations.json, tests/Test-CombinedFloor.js,
tests/Test-PagesBuild.ps1, docs/COMPARISON_WEBSITE.md and PROGRESS.md.

Validation: spatial, interpolation, chart guide, comparison and combined
explorer JavaScript checks passed in the available Node runtime. Floor data,
combined validation, derived data, projection, local site and Pages build
checks passed. Synthetic fixtures exercise approved predictions and mapped
differences. The in-app browser timed out connecting to the local server, so
visual and keyboard review remains unverified.

Next recommended task: confirm physical placement and timing evidence for
representative locations, then review the local map. Stage 5 has not started.

## Combined speaker Stage 1

Mapped 20 within-session pairs and audited their available export metadata.
Added a reproducible REW sum comparison and recorded results in
data/validation/combined-stage-1.json. Both example pairs meet the 95% target,
with localized diagnostic flags. They remain partial pending physical timing,
level and window evidence. Other pairs lack comparison evidence. Floor
placement remains unconfirmed.

Files changed: processing/CombinedValidation.cs,
processing/Validate-CombinedPairs.ps1, tests/Test-CombinedValidation.ps1,
data/validation/combined-stage-1.json, docs/COMBINED_STAGE_1_VALIDATION.md,
and PROGRESS.md.

Validation: audit and combined validation checks passed. No source data or UI
changed. Next recommended task: confirm reference geometry and REW settings,
then collect further pair comparisons before Stage 2.


## Combined validation tolerance decision

At the user's request, changed the 0.03 normalized magnitude-error limit to a
diagnostic flag. The 95% within 0.5 dB target remains, with outlier review and
shared timing and level evidence required for a pass. Both example pairs meet
the percentage target and have localized flagged bins. Physical timing and
the cause of the discrepancies remain unverified.

Files changed: `docs/COMBINED_SPEAKER_PLAN.md` and `PROGRESS.md`.
Validation: reviewed the criteria and Stage 1 prompt for consistency and
checked Git whitespace. No runtime or source data changes.

Next recommended task: review timing and IR window evidence for Stage 1.

## Combined discrepancy investigation

Checked the magnitude and phase differences against the two REW sum exports.
The largest non-null dB discrepancies were 1.821 dB (old, 1,076 Hz) and
1.806 dB (new, 394 Hz). The largest normalized magnitude errors were 0.0759
and 0.0823 respectively. These are localized discrepancies and their cause is
not yet established. REW documents that arithmetic uses IR windows and that
the result has its own window settings.

Files changed: `PROGRESS.md`. Validation: recomputed both full-grid sums and
inspected the discrepant bins. No source data changed. Next task: inspect
original and sum IR window and timing settings with the user.

## Old combined export recheck

The re-exported old sum is unsmoothed at 0.36621094 Hz spacing and matches all
54,477 source frequencies. Of 54,308 non-null bins, 54,216 (99.83%) agree
within 0.5 dB. The separate 0.03 normalized magnitude-error limit is exceeded
in 54 bins between 99 and 2,726 Hz, with a maximum of 0.0759 near 1,076 Hz.
The old pair meets the percentage target but does not meet the all-bin error
limit. Investigate discrepancies and timing evidence before passing either
pair.

Files changed: `PROGRESS.md`. Source exports remain untouched.
Validation: compared the old sum with complex addition of the original L/R
exports over the full shared grid. Next task: investigate the discrepant
bins and REW window settings.

## Initial combined export check

Inspected the two supplied REW sums. The old export used 1/6-octave smoothing
and 96 PPO spacing, so it needs re-exporting unsmoothed at linear resolution.
The new export matches the source grid at all 54,477 rows. Of 53,823 non-null
bins, 53,782 agreed within 0.5 dB. Six bins exceeded the proposed 0.03
normalized magnitude-error threshold, with a maximum of 0.0823. Investigate
these discrepancies before passing the new pair. Physical timing remains
unverified.

Files changed: `PROGRESS.md` only. Supplied exports were left unchanged.
Validation: compared the new sum against the original L/R SPL and phase
exports using complex addition. The old sum is not suitable for this check.

Next recommended task: re-export the old sum with no smoothing and linear
measurement resolution.

## Combined speaker plan revisions

Updated the plan with proposed REW agreement tolerances, per-pair validation
decisions, shared session normalization, separate spatial confirmation, and
explicit band weighting and missing-data rules. Kept averaging diagnostics
optional and allowed a separately reviewed measured-only band-map scope.
Updated the stage prompts to reflect these decisions.

Files changed: `docs/COMBINED_SPEAKER_PLAN.md` and `PROGRESS.md`.

Validation: reviewed the documentation diff and checked Git whitespace.
No runtime changes or REW validation were performed. The proposed tolerances
and timing evidence remain subject to review.

Next recommended task: review the revised Stage 1 criteria before collecting
REW comparison exports.

## Combined speaker plan review

Reviewed `docs/COMBINED_SPEAKER_PLAN.md` against the data audit, existing
normalization and floor mapping. Recommended explicit validation gates,
normalization and missing-data rules, and separating optional diagnostics and
band maps from the core prediction. No implementation or plan changes made.

Files changed: `PROGRESS.md`.

Validation: inspected the plan, source export headers and relevant methodology;
`git diff --check` passed before this entry. Timing remains unverified.

Next recommended task: review the proposed Stage 1 validation criteria before
collecting REW comparison exports.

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

Milestones 0â€“7 are merged. PR #8 was approved and merged into main.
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

## Combined speaker Stage 2

Added a deterministic derived-data builder for vector sum, RMS average and
vector average. It combines raw samples before shared-reference normalization
and display binning. The checked-in output includes source IDs, timing status,
coverage, cancellation counts and relative power summaries. All predictions
remain withheld from public use because physical timing is unconfirmed.

Files changed: processing/CombinedDerived.cs, processing/Build-CombinedDerived.ps1,
tests/Test-CombinedDerived.ps1, data/derived/combined-stage-2.json,
docs/COMBINED_STAGE_2_DERIVED.md and PROGRESS.md.

Validation: derived-data checks passed, including reproducibility, formula
and error cases, coverage and REW example agreement. Stage 1 checks passed.
No UI or source measurements changed. Physical timing and usable frequency
ranges remain unconfirmed. Next recommended task: review timing and level
evidence before authorizing any public L+R view.

## Combined speaker Stage 3 — frequency explorer

Added L, R and predicted L+R selection to the frequency chart. The public
projection admits only passed pairs with confirmed physical reference and
approved ranges. Current evidence admits zero pairs, so the UI explains why
prediction is unavailable. Approved locations can be viewed individually in
Old or New. Differences require all ten locations in both sessions per bin.
The floor map and averaging diagnostics are unchanged.

Files changed: .gitattributes, AGENTS.md, README.md, docs/COMPARISON_WEBSITE.md,
processing/Build-CombinedDerived.ps1, processing/Build-CombinedExplorer.ps1,
processing/Build-Pages.ps1, tests/Test-CombinedExplorer.js,
tests/Test-CombinedExplorer.ps1, tests/Test-LocalSite.ps1, webapp/combined.js,
webapp/combined-data.json, webapp/comparison.js, webapp/index.html,
webapp/styles.css and PROGRESS.md. LF attributes keep generated data
reproducible on Windows.

Validation: combined Stage 1 and 2 checks, projection tests, JavaScript
comparison, chart guide, interpolation and combined explorer checks, local
site checks, Pages builds and Git whitespace checks passed. JavaScript
checks ran in the available Node runtime. Synthetic approvals exercise the
range gate and summary calculations. The in-app browser could not reach
the local server, so visual, mobile and keyboard interaction checks remain
unverified. Native radio and select controls retain keyboard focus styles.

Known limitations: physical timing and level remain unconfirmed. The
Stage 1 audit needs a reviewed evidence update before any prediction can
appear. Next recommended task: confirm reference geometry and REW settings
for a representative pair, then review the local explorer before proceeding.
