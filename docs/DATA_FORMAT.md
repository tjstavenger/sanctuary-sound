# Processed REW data

## Rebuild on Windows 11

From the repository root in PowerShell, run

    .\processing\Build-RewData.ps1
    .\tests\Test-ProcessedData.ps1

The build uses PowerShell and its .NET runtime to compile the local C# helper.
No network access or third-party packages are required. Use
`-OutputDirectory <path>` to write to another directory. The build replaces
the three generated files in that directory after validating the inputs.
The test accepts `-DataDirectory <path>`. Run the commands in separate
PowerShell sessions if the helper types are already loaded.

## Inputs and provenance

The pipeline reads the REW V5.31.3 SPL and RT60 text exports under
`source-data/rew/exports/`. It hashes the original MDAT files and records
each export's path and SHA-256. Export hashes use UTF-8 text with LF line
endings and no BOM so Git's Windows line endings do not change them. MDAT
hashes use the original file bytes. The pipeline does not decode MDAT numeric data or
recalculate REW's acoustic metrics. See [the audit](DATA_AUDIT.md) for
sample values and validation limits.

The current dataset contains 50 numbered measurements. Old has ten each for
L and R from January 3. New has ten each for L, R and directly measured L+R
from the December 29 retake. The center session and REW averages are excluded.
The raw and L+R December 29 MDAT files are recorded separately in session
provenance. IDs combine session, speaker and the number
in the original name, for example `old-L-1`. Numbers are identifiers, and
do not establish physical locations or old/new pairing by themselves. The
project owner has confirmed that numbered points 1–10 are the same physical
locations across the Old and New sessions; paired location differences rely
on this confirmation.

## Files

### measurements.json

Schema version 1 contains session identities and MDAT hashes, units,
normalization metadata, measurements and a shared `frequency_hz` array.
Each measurement has its original name, session, speaker, number, source
paths and hashes. Its `spl_db` and `phase_degrees` arrays correspond
element by element to `frequency_hz`. The build verifies every frequency
against the first export. These are unsmoothed REW-exported values.

`rew_metrics` contains REW-derived rows for one-third-octave bands and
one full-band row with `band_hz: null`. EDT, T20, T30 and Topt are in
seconds, with their respective fit correlations retained. Topt start/end
are in dB. C50/C80 are in dB, D50 in percent and TS in seconds.
T60M is zero in the exports and is represented as null because the decay
model was unavailable. No missing metric is estimated. Fit quality varies
by band and requires review before interpreting decay estimates.

### CSV files

- `measurements.csv` lists identities, reference means and source paths.
- `decay-bands.csv` contains one row per measurement and band, joined by
  `id`. The full-band label is `full` and unavailable T60M is blank.

The dense curves are available in JSON and the original SPL text exports.

## Relative shape normalization

For each curve, `reference_mean_db` is the arithmetic mean of unsmoothed
SPL samples from 500 through 2000 Hz inclusive. Each session's
`session_reference_db` is the equal-weight mean of its 20 curve reference
means, including both sides. The new L+R measurements use the same reference
and do not contribute to it. Subtract that one session reference from every
SPL sample in that session to obtain a relative curve. The raw arrays remain
unchanged. The linear frequency grid gives equal weight to each Hz sample,
not each octave. No smoothing or band averaging is applied to the curves.

This removes a common constant offset while preserving differences among
locations and sides. Playback/calibration levels may differ between sessions,
so normalized differences describe relative response shape and cannot
establish absolute loudness. Keep left and right separate in comparisons.
New L+R responses come directly from REW exports. The historical old L+R
prediction is kept separately in the combined projection.

## Validation

The build rejects nonfinite values, mismatched names, missing or different
frequency grids and unexpected RT formats. The independent test checks JSON
syntax, every SPL/phase sample against its source text, source export hashes,
representative RT columns against every row, reference calculations and CSV
row counts. These checks validate transcription from supplied REW exports.
They do not independently validate REW's calculations or acoustic conditions.
