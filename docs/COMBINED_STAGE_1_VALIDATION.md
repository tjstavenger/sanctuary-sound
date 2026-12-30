# Historical Old L+R prediction validation

The current L+R explorer combines only the January 3 Old Left and Right
measurements. The New L+R view uses direct December 29 REW measurements.
Predictions or validation evidence for a prior New session are not retained.

Run from the repository root in PowerShell:

    .\processing\Validate-CombinedPairs.ps1
    .\tests\Test-CombinedValidation.ps1

The audit writes `data/validation/combined-stage-1.json` and checks the ten
Old within-session pairs against their original names and exports. Location
numbers identify sweeps and do not establish physical matching between
sessions.

## Evidence and decisions

The operator confirmed consecutive Old Left/Right sweeps at the same
microphone placement, equal amplifier settings, and evenly distributed mono
input. Export headers identify acoustic timing from LINE_OUT R and record
estimated IR delays. Those delays are retained in the report and are not
removed or independently aligned. The header alone does not establish
reference-speaker geometry, actual IR shifts, gain, polarity, or IR windows.

The Old location-1 example uses the unsmoothed REW A+B export. Complex pressure
is added using the exported raw SPL and phase. Near-null bins have predicted
magnitude below one tenth of the sum of input magnitudes. The diagnostic
magnitude error is divided by the summed input magnitudes.

The direct REW comparison met the accepted percentage target. Its localized
discrepancies were accepted by the operator for this prediction purpose; their
cause remains unresolved. The operator authorized applying the checked
calculation to the other Old pairs after verifying source identities and
frequency grids. Those pairs have not each been independently compared with
REW. Source hashes and decisions are recorded in
`data/validation/combined-review.json`; a changed source requires a new review.

## Floor placement

Floor-map coordinates remain provisional. Within-session pairing does not
confirm old/new physical matches. Confirm the annotated plan against session
notes separately before enabling spatial differences.
