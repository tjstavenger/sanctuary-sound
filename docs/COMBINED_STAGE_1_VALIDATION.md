# Combined speaker Stage 1 validation

Run from the repository root in PowerShell

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Validate-CombinedPairs.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-CombinedValidation.ps1

The audit writes data/validation/combined-stage-1.json. It checks the 20
within-session pairs against the CSV and original export names. The excluded
R Far Field Dec 26 is not included. Location numbers identify sweeps and do
not establish physical matching between sessions.

## Evidence and decisions

The user confirmed consecutive L/R sweeps at the same microphone placement,
equal amplifier settings and evenly distributed mono input. Export headers
identify acoustic timing from LINE_OUT R with no timing offset and record
estimated IR delays. These delays are retained in the report and are not
removed or independently aligned. The header does not establish unchanged
reference-speaker geometry, actual IR shifts, gain, polarity or IR windows.
Verify these in REW and the session notes before approving physical prediction.

The pair 1 examples use unsmoothed A+B exports and match all 54,477 frequency
bins without conversion. Complex pressure is added using the exported raw
SPL and phase. Near-null bins have predicted magnitude below one tenth of
the sum of input magnitudes. The 0.03 diagnostic is absolute magnitude
difference divided by the sum of input magnitudes. It includes near-nulls.

| Session | Non-null within 0.5 dB | Near-null | Diagnostic flags | Largest non-null error |
| --- | --- | --- | --- | --- |
| Old | 54,216 / 54,308 (99.83%) | 169 | 54, 99–2,726 Hz | 1.821 dB at 1,076 Hz |
| New | 53,782 / 53,823 (99.92%) | 654 | 6, 175–865 Hz | 1.806 dB at 394 Hz |

Flags are localized within the reported ranges, with maximum normalized
errors 0.0759 and 0.0823 respectively. Their cause is unresolved. Both
examples meet the numerical percentage target, but neither establishes
shared physical timing and level. They are partial with no usable range
approved. Other pairs fail the evidence gate until compared. Obtain REW
window, timing, polarity and gain settings, confirm reference geometry, and
collect additional representative A+B exports before approving ranges.

## Floor placement

The existing floor-locations.json explicitly marks placement unconfirmed.
Its coordinates are provisional. Within-session pairing does not confirm
old/new physical matches. Confirm the annotated plan against session notes
separately before enabling spatial differences.

No derived public data or interface changes are made in this stage.
