# Combined speaker views — staged implementation plan

## Reviewed change to validation scope

The operator confirmed the measurement conditions and authorized using the
January 3 Old location-1 REW sum to check the calculation for the Old
within-session pairs. The Old result was accepted for this audience. Other
Old pairs receive modeled predictions after source identity and grid checks,
with their lack of individual REW comparison recorded explicitly. New L+R is
directly measured on December 29 and is not synthesized from separate
Left/Right measurements. Physical old/new floor matching remains unconfirmed.

## Goal and scope

The explorer keeps L and R as measured traces. The New L+R view uses direct
December 29 measurements. Only the historical Old L+R view is calculated from
the Old Left and Right traces. Label these origins separately; do not generate
New predictions or assume old and new locations match across sessions.

This document proposes future work. Each stage requires review before work
begins. No calculated data or UI is added by this plan.

## Calculation choices

For each Old shared frequency bin, let `L` and `R` be exported SPL in dB, and
`phiL` and `phiR` be phase converted from degrees to radians. Use relative
pressure units consistently and retain unnormalized source levels for combining.

- **Predicted L+R (vector sum)** — compute `pL = 10^(L/20) * exp(i*phiL)` and
  likewise for R. The result is `20*log10(abs(pL+pR))`. This predicts coherent
  mono playback under linear, time-invariant conditions. Retain phase of the sum
  if useful for validation. Handle zero or near-zero magnitude without emitting
  nonfinite JSON. Document any display floor and preserve a null/floor flag.
- **RMS average (diagnostic)** — `10*log10((10^(L/10)+10^(R/10))/2)`.
  This is a phase-independent mean of the two energies. For an incoherent
  energy sum, omit the division by two, giving 3.01 dB more. Neither is a
  coherent both-speaker response.
- **Vector average (diagnostic)** — `20*log10(abs((pL+pR)/2))`, 6.02 dB below
  the vector sum for two traces. This matches the mathematical averaging
  convention, subject to REW timing, windowing and level settings. It is not
  the physical sum at the original drive levels.

Keep the diagnostics distinct from the main L+R selection. Prefer an optional
method selector or expandable explanation under L+R if the team wants to see
all three. Do not silently present an average as the predicted sum.

## Stage 1 — Verify pairing and timing

- Map the ten retained January 3 Old within-session L/R pairs by original names
  and location IDs. Record the user's same-microphone confirmation and verify
  the mapping against the source exports. The New L+R dataset is measured
  directly.
- Audit each pair's reference source, IR shifts, delay, gain, polarity and
  window settings. Verify that the reference speaker and its geometry were
  unchanged between sweeps. Equal amp settings alone cannot prove phase
  alignment. Do not align each speaker's impulse peak independently because
  that can remove real travel-time differences.
- Compare the Old reference pair with REW Trace Arithmetic A+B using the
  original measurements and matching windows and levels. Export unsmoothed
  results with phase where available. Check representative additional pairs
  with different timing settings. Record source IDs, settings, frequency grids,
  coverage and discrepancies. REW agreement verifies the calculation against
  REW; physical prediction also requires shared timing and level evidence.
- The approved numerical target is at least 95% of non-null overlapping bins
  within 0.5 dB of REW, with no unexplained systematic discrepancies. Define
  a near-null as a sum below -20 dB relative to the sum of the two input
  magnitudes at that bin. Report non-null agreement and near-null coverage
  separately.
- Use 0.03 times the summed input magnitudes as a diagnostic flag for absolute
  magnitude error, including near-nulls. Exceeding this flag in individual
  bins does not automatically fail a pair. Record the count, frequency range,
  largest errors and excluded bins. Review flagged regions for clustering or
  systematic timing or level errors. Withhold a pass if discrepancies remain
  unexplained and systematic, or if evidence is insufficient. Record any grid
  conversion and the rationale for accepting documented local exceptions.
- Record pass, partial or fail for each pair and usable frequency range.
  Pass requires numerical agreement and shared-reference evidence. Partial
  results may be used only for explicitly validated pairs and ranges, with
  coverage shown. Fail or missing evidence withholds the vector prediction.
  Start with one example per session, then collect additional REW comparisons
  as needed for each Old pair or range before marking it passed.
  Phase-independent diagnostics can remain available as diagnostics only.
- Confirm floor-map placement separately. Within-session L/R pairing does not
  establish old/new physical pairing. Record mapping evidence and keep spatial
  differences unavailable until matched locations are confirmed.

## Stage 2 — Generate and test derived data

- Add a deterministic local processing step for Old using the existing shared
  frequency grid and `spl_db` / `phase_degrees` arrays in `measurements.json`.
  Keep original data immutable. Store derived results separately with source IDs, method,
  units, timing validation status, assumptions and version.
- Keep New L+R as a direct REW measurement; do not synthesize or replace it.
  Test Old equal in-phase signals (sum +6.02 dB), equal opposite-phase signals
  (cancellation), unequal levels, RMS and vector average conventions, finite
  output, missing pairs and frequency-grid mismatches. Verify results against
  the REW examples from Stage 1 and document tolerances. Check reproducible
  builds and exclude non-spatial source records.
- Combine raw levels before applying session normalization. Use the existing
  shared `session_reference_db` (the mean of the 20 individual 500–2000 Hz
  reference means) for L, R and predicted L+R. This retains combined gain
  relative to the single-speaker reference. Never normalize L and R independently
  before summing. Avoid absolute loudness claims across sessions.
- Sum on the original shared frequency grid before display binning or averaging
  locations. Apply the session reference to the resulting dB values, then use
  the documented display aggregation. Record valid coverage per bin and session.
  Distinguish missing data from true zero-pressure cancellation. Keep true zeros
  as zero power for power summaries, flag them for dB displays, and never silently
  replace them with a finite floor in calculations.

## Stage 3 — Add L+R to the frequency explorer

- Keep L, R and L+R selections while preserving current L/R behavior. Show
  New L+R as measured and Old L+R as the validated vector prediction. If
  diagnostics are enabled, label each method explicitly and keep its units
  and level conventions visible.
- Provide Old, New and Difference views where valid. Use the same frequency
  range and normalization; label the Old prediction and New measurement
  distinctly. Show coverage and use
  equal-weight summaries over validated locations. If coverage differs,
  restrict both summaries to a documented comparable population or suppress the
  difference. Never assume numbered old/new seats are paired. Check chart bins,
  axis bounds, location selection, keyboard use, mobile layout and text
  alternatives.
- Label L+R as predicted, with plain-language help and expandable formulas.
  Explain that timing errors, changed routing, gain, polarity, room conditions,
  and nonlinearity can change the result. The prediction assumes identical mono
  input; stereo program material can differ. Keep RMS and vector averages as
  validation tools initially. Add public diagnostic controls only if requested.

## Stage 4 — Extend spatial views and document limits

- Add the Old prediction and directly measured New L+R to measured-location
  map views, clearly marking calculated versus measured points. Keep any
  interpolated surface separately labeled as an estimate. Confirm physical
  mapping before enabling spatial differences.
  Interference can change rapidly between seats, so warn that interpolated
  L+R is particularly uncertain. Test map values and existing bounds.
- Keep C50, C80 and T20 unavailable for L+R until a separately validated
  combined impulse-response workflow exists. Do not average the individual
  clarity or decay values to represent both speakers.
- Update methodology, help, tests and Pages build checks. Review the local site
  before proposing publication. Retain separate L/R measured views throughout.

## Stage 5 — Add frequency-range heatmaps

- Keep the existing individual-frequency choices and add Bass (50–250 Hz),
  Midrange (250–2,000 Hz), Treble (2,000–8,000 Hz), and Full measured range
  (approximately 50–20,000 Hz). Full includes frequencies above 8,000 Hz.
  Clamp to the actual shared frequency grid and display the effective limits.
  Explain these teaching bands alongside the controls, since the chart's treble
  range extends above 8,000 Hz.
- At each location, calculate a band summary from the unsmoothed curve. Use an
  equal-per-log-frequency weighted mean of linear power, converted back to dB
  `10*log10(sum(w * 10^(SPL/10)) / sum(w))`. Treat each sample as representing
  the interval between adjacent log-frequency midpoints, with endpoints clipped
  to the measured range. Weight each interval by its log width inside the
  requested band. Shared boundaries have zero width and cannot be double counted.
  Document effective limits and coverage. For predicted L+R, sum complex
  pressures at each frequency first, then calculate the band summary. Apply
  the shared session reference to the resulting dB summary.
- Mark a band unavailable if required samples are missing. Retain true
  cancellation as zero power and flag an all-zero band as unavailable in dB.
  Test that applying a constant reference before or after power averaging
  gives the same result.
- Apply the same method, limits and documented session normalization to Old,
  New and Difference views. Label the legend as band-average relative level.
  Spatial differences require confirmed matched locations and valid values
  in both sessions.
  The result describes coverage across a frequency range, not actual speech or
  music SPL. A real program-level prediction would require a source spectrum
  and calibrated playback levels. Explain this in expandable help.
- Calculate summaries at locations before spatial interpolation. Keep measured
  L/R, predicted L+R and interpolated surfaces distinguishable. Test constant
  curves, unequal bin spacing, band edges, missing data and agreement with a
  direct calculation. Check legend, keyboard controls and existing single-
  frequency behavior. Review the local heatmap before publication.
  Measured L/R band maps may proceed independently if L+R validation fails,
  subject to a separately reviewed scope change.

## References and decision gates

- [REW All SPL graph and averaging](https://www.roomeqwizard.com/betahelp/help/html/graph_allspl.html)
- [REW measurement timing references](https://www.roomeqwizard.com/help/help/html/makingmeasurements.html)
- [Project data format](DATA_FORMAT.md) and [chart methodology](COMPARISON_WEBSITE.md)

The existing project rule against averaging SPL curves into a combined response
still applies. The proposed vector sum is a separately labeled prediction,
conditional on validation. Update project rules and methodology explicitly when
the feature is approved for implementation. This plan does not authorize a
deployment or claim that the exported phase has already passed validation.

## AI Coding Agent prompts

Use one prompt at a time after the preceding stage has been reviewed and
merged. Each stage has its own branch and PR. The plan PR itself must be
merged before starting Stage 1.

### Stage 1 prompt — Verify pairing and timing

```text
Read AGENTS.md, README.md, PROGRESS.md, and docs/COMBINED_SPEAKER_PLAN.md.
Implement Stage 1 only, Verify pairing and timing. Start from the latest
merged main on a new feature branch and open a PR targeting main.
Verify the ten retained January 3 Old within-session L/R pairs, audit timing
and level metadata, and compare the Old reference pair against REW A+B.
Record pass, partial or fail by pair and range using the approved 95% / 0.5 dB
target. Treat the 0.03 normalized magnitude error as a diagnostic flag, review
outliers for systematic discrepancies, and require separate physical-reference
evidence. Check floor placement separately.
Document settings, tolerances, discrepancies and any example exports you
need me to provide. Do not claim validation if evidence is missing.
Run relevant checks, update PROGRESS.md, and report results and limitations
in the PR. Wait for my review before merging or starting Stage 2.
```

### Stage 2 prompt — Generate and test derived data

```text
Read AGENTS.md, README.md, PROGRESS.md, and docs/COMBINED_SPEAKER_PLAN.md.
Implement Stage 2 only, Generate and test derived data. Start from the latest
merged main on a new feature branch and open a PR targeting main.
Use the Stage 1 validation results. Generate deterministic Old-only derived
data for the vector sum, RMS average and vector average as supported by the
evidence. Retain the directly measured New L+R data without synthesizing it.
Use the shared session reference after summation. Test formulas, edge cases,
source pairing, normalization, coverage and REW agreement.
Preserve raw data and document any unvalidated outputs. Do not add UI yet.
Run relevant checks, update PROGRESS.md, and report results and limitations
in the PR. Wait for my review before merging or starting Stage 3.
```

### Stage 3 prompt — Add L+R to the frequency explorer

```text
Read AGENTS.md, README.md, PROGRESS.md, and docs/COMBINED_SPEAKER_PLAN.md.
Implement Stage 3 only, Add L+R to the frequency explorer. Start from the
latest merged main on a new feature branch and open a PR targeting main.
Preserve measured L/R views and add the validated predicted L+R view.
Keep averaging diagnostics in validation unless requested for display. Support valid
Old, New and Difference views with consistent normalization and explain
the assumptions and limitations in plain language. Test accessibility,
responsive layout and chart calculations. Do not extend heatmaps yet.
Run relevant checks, update PROGRESS.md, and report results and limitations
in the PR. Wait for my review before merging or starting Stage 4.
```

### Stage 4 prompt — Extend spatial views

```text
Read AGENTS.md, README.md, PROGRESS.md, and docs/COMBINED_SPEAKER_PLAN.md.
Implement Stage 4 only, Extend spatial views and document limits. Start from
the latest merged main on a new feature branch and open a PR targeting main.
Add validated predicted L+R to location maps. Require confirmed physical
mapping for spatial differences. Distinguish measured points,
calculated predictions and interpolated estimates. Keep combined C50, C80
and T20 unavailable without separate validation. Test map values and labels.
Run relevant checks including the Pages build, update PROGRESS.md, and
report results and limitations in the PR. Wait for my review before merging
or starting Stage 5.
```

### Stage 5 prompt — Add frequency-range heatmaps

```text
Read AGENTS.md, README.md, PROGRESS.md, and docs/COMBINED_SPEAKER_PLAN.md.
Implement Stage 5 only, Add frequency-range heatmaps. Start from the latest
merged main on a new feature branch and open a PR targeting main.
Keep individual-frequency choices and add bass, midrange, treble and full
measured range. Use the documented log-frequency weighted power calculation
at each location, including validated L+R where available. Explain the
relative-level legend and limits for real program material. Test band edges,
missing data, normalization and map controls. Review the local heatmap.
Run relevant checks including the Pages build, update PROGRESS.md, and
report results and limitations in the PR. Wait for my review before merging.
```
