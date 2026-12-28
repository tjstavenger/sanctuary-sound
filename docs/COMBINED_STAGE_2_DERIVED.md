# Combined speaker Stage 2 derived data

The subsequent operator review authorized the checked calculation for all
20 pairs. Location 1 in each session was compared directly with REW.
Other pairs are modeled using the same method and checked source grids.
The original Stage 2 record below describes the earlier diagnostic-only state.
See [Stage 1 validation](COMBINED_STAGE_1_VALIDATION.md) for the current decision.

Run from the repository root in PowerShell

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-CombinedDerived.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-CombinedDerived.ps1

The builder reads `data/processed/measurements.json` and the Stage 1 pairing
report. It writes `data/derived/combined-stage-2.json` without changing source
measurements. The output is for diagnostics. All current pairs have unconfirmed
physical timing and `public_prediction_allowed` is false. A future review must
approve frequency ranges before publishing predictions. The builder refuses a
pass status until range handling has been reviewed.

For each shared frequency, the vector sum adds complex pressures from raw SPL
and phase. RMS average is the square root of mean input power. Vector average
is half the vector sum magnitude. These averages are diagnostics and do not
represent both speakers playing at their original levels. The calculation
assumes coherent mono input, shared timing, unchanged gain and polarity, and a
linear system. Stage 1 REW agreement does not establish those conditions.

The shared session reference is subtracted after combining. This preserves
combined gain relative to the single-speaker reference. Session levels may
differ, so relative values cannot establish absolute loudness changes.

The output stores 180 logarithmic display bins. Each dB value is the arithmetic
mean of the original-grid relative dB samples in its bin. Mean relative power
is also retained for each method, with zero pressure contributing zero power.
An exact cancellation, or a magnitude within 1e-12 of the summed input
pressure, is flagged as zero. A bin containing any such sample has null vector
sum and vector average dB values. Counts describe original samples, including
zeros. Session coverage counts all ten pairs without pairing old and new seats.
The common input grid and matching array lengths are required. Missing values
or pairs fail the build. No interpolation is performed.

Tests check in-phase gain, cancellation, unequal levels, averaging conventions,
invalid inputs, pairing, coverage, reproducible output and the Stage 1 REW
exports. The agreement target remains 95% of non-null bins within 0.5 dB.
Local discrepancy flags and physical timing limitations remain in the
[Stage 1 report](COMBINED_STAGE_1_VALIDATION.md).
