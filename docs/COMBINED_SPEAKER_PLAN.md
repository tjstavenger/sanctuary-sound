# Combined speaker views — staged implementation plan

## Goal and scope

Add L, R and L+R selection for frequency response in the static explorer. L and
R remain measured traces. L+R is a calculated prediction for the same mono signal
feeding both speakers at the measured drive levels. It is never labeled as a
direct measurement. The user confirmed the left/right sweeps at each location
were taken at the same microphone placement, consecutively, with equal amp
settings and evenly distributed mono signal. Pair only within a session and
location. Do not assume old and new locations match across sessions.

This document proposes future work. Each stage requires review before work
begins. No calculated data or UI is added by this plan.

## Calculation choices

For each shared frequency bin, let `L` and `R` be exported SPL in dB, and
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

- Map the 20 within-session L/R pairs by original names and location IDs.
  Record the user's same-microphone confirmation and verify the mapping against
  the source exports. Continue excluding `R Far Field Dec 26`.
- Audit export headers for timing reference, offsets, delay and level settings.
  Check that phase retains relative arrival time, including any REW IR shifts,
  and that the acoustic reference was consistent within each pair. Equal amp
  settings alone cannot prove the phase alignment. Do not align each speaker's
  impulse peak independently because that can remove real travel-time differences.
- Compare one old and one new pair with REW Trace Arithmetic A+B using the
  original measurements and matching windows and levels. Also compare RMS and
  vector averages if those outputs will be offered. Export only these examples
  if needed. Record settings, tolerances, discrepancies and source identities.
- Acceptance requires agreement across the usable frequency range, with special
  handling of deep nulls. If timing cannot be established, hold back the vector
  prediction and show only clearly labeled phase-independent diagnostics.

## Stage 2 — Generate and test derived data

- Add a deterministic local processing step using the existing shared frequency
  grid and `spl_db` / `phase_degrees` arrays in `measurements.json`. Keep original
  data immutable. Store derived results separately with source IDs, method,
  units, timing validation status, assumptions and version.
- Test equal in-phase signals (sum +6.02 dB), equal opposite-phase signals
  (cancellation), unequal levels, RMS and vector average conventions, finite
  output, missing pairs and frequency-grid mismatches. Verify results against
  the REW examples from Stage 1 and document tolerances. Check reproducible
  builds and exclude the far-field trace.
- Combine raw levels before applying any session normalization. Define and
  document a consistent reference for old/new comparisons. Never normalize L
  and R independently before summing. Avoid absolute loudness claims across
  sessions with uncertain calibration.

## Stage 3 — Add L+R to the frequency explorer

- Add L, R and L+R selections while preserving current L/R behavior. Default
  L+R to the validated vector sum. If diagnostics are enabled, label each
  method explicitly and keep their units and level conventions visible.
- Provide Old, New and Difference views where valid. Calculate differences
  using the same method and normalization on both sessions. Check chart bins,
  axis bounds, location selection, keyboard use, mobile layout and text alternatives.
- Label L+R as predicted, with plain-language help and expandable formulas.
  Explain that timing errors, changed routing, gain, polarity, room conditions,
  and nonlinearity can change the result. The prediction assumes identical mono
  input; stereo program material can differ.

## Stage 4 — Extend spatial views and document limits

- Add the validated prediction to measured-location map views, clearly marking
  calculated points. Keep any interpolated surface separately labeled as an
  estimate. Test the map against the derived source values and existing bounds.
- Keep C50, C80 and T20 unavailable for L+R until a separately validated
  combined impulse-response workflow exists. Do not average the individual
  clarity or decay values to represent both speakers.
- Update methodology, help, tests and Pages build checks. Review the local site
  before proposing publication. Retain separate L/R measured views throughout.

## Stage 5 — Add frequency-range heatmaps

- Keep the existing individual-frequency choices and add Bass (50–250 Hz),
  Midrange (250–2,000 Hz), Treble (2,000–8,000 Hz), and Full measured range.
  Clamp to the actual shared frequency grid and display the effective limits.
  Treat adjacent band boundaries consistently so bins are not counted twice.
- At each location, calculate a band summary from the unsmoothed curve. Use an
  equal-per-log-frequency weighted mean of linear power, converted back to dB
  `10*log10(sum(w * 10^(SPL/10)) / sum(w))`, with weights from log-frequency
  intervals. This avoids letting the dense high-frequency Hz samples dominate.
  Document edge handling and missing data. For predicted L+R, sum complex
  pressures at each frequency first, then calculate the band summary.
- Apply the same method, limits and documented session normalization to Old,
  New and Difference views. Label the legend as band-average relative level.
  The result describes coverage across a frequency range, not actual speech or
  music SPL. A real program-level prediction would require a source spectrum
  and calibrated playback levels. Explain this in expandable help.
- Calculate summaries at locations before spatial interpolation. Keep measured
  L/R, predicted L+R and interpolated surfaces distinguishable. Test constant
  curves, unequal bin spacing, band edges, missing data and agreement with a
  direct calculation. Check legend, keyboard controls and existing single-
  frequency behavior. Review the local heatmap before publication.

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
Verify the 20 within-session L/R pairs, audit timing and level metadata,
and compare one old and one new pair against REW A+B when possible.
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
Use the Stage 1 validation results. Generate deterministic derived data for
the vector sum, RMS average and vector average as supported by the evidence.
Test formulas, edge cases, source pairing, normalization and REW agreement.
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
Label optional averaging diagnostics distinctly if enabled. Support valid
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
Add validated predicted L+R to location maps. Distinguish measured points,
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
