# Combined speaker Stage 2 derived data

The derived dataset contains predicted L+R results only for the historical
January 3, 2026 Old session. Its output `source` is `predicted`. The New L+R
view uses direct December 29, 2026 REW measurements; its projection `source`
is `measured`. These source labels describe different origins, not equivalent
measurements. See
[Stage 1 validation](COMBINED_STAGE_1_VALIDATION.md) for the Old prediction
evidence.

Run from the repository root in PowerShell

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-CombinedDerived.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-CombinedDerived.ps1

The builder reads `data/processed/measurements.json` and the Stage 1 pairing
report. It writes `data/derived/combined-stage-2.json` without changing source
measurements. The output preserves each Old pair's review status and usable
frequency range. The builder refuses a pass status until the review report has
approved the range and physical reference. It does not derive New predictions.

For each shared frequency, the vector sum adds complex pressures from raw SPL
and phase. RMS average is the square root of mean input power. Vector average
is half the vector sum magnitude. These averages are diagnostics and do not
represent both speakers playing at their original levels. The calculation
assumes coherent mono input, shared timing, unchanged gain and polarity, and a
linear system. Old Stage 1 REW agreement does not establish those conditions
by itself.

The shared session reference is subtracted after combining. This preserves
combined gain relative to the single-speaker reference. Session levels may
differ, so relative values cannot establish absolute loudness changes.

The output stores 180 logarithmic display bins. Each dB value is the arithmetic
mean of the original-grid relative dB samples in its bin. Mean relative power
is also retained for each method, with zero pressure contributing zero power.
An exact cancellation, or a magnitude within 1e-12 of the summed input
pressure, is flagged as zero. A bin containing any such sample has null vector
sum and vector average dB values. Counts describe original samples, including
zeros. Old coverage counts its ten pairs without pairing Old and New seats.
The common input grid and matching array lengths are required. Missing values
or pairs fail the build. No interpolation is performed.

Tests check in-phase gain, cancellation, unequal levels, averaging conventions,
invalid inputs, pairing, coverage, reproducible output and the Stage 1 REW
exports. The agreement target remains 95% of non-null bins within 0.5 dB.
Local discrepancy flags and physical timing limitations remain in the
[Stage 1 report](COMBINED_STAGE_1_VALIDATION.md).
