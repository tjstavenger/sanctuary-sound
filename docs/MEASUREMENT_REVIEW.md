# Measurement display review

## Scope and result

The published explorer was opened in a browser. Its left, right and L+R
frequency-chart tables were sampled at the first, middle and last display bins.
All nine sampled rows agreed with the checked-in projections at the displayed
two-decimal precision. This was a sample of the deployed UI, not an exhaustive
comparison of the deployed files. Local validation checked every source-text
SPL/phase sample in the processed data and the comparison-data checks passed.
The floor-band and combined-projection reproducibility checks also passed.

| Published bin | Left Old / New | Right Old / New | L+R Old / New |
| --- | --- | --- | --- |
| 51 Hz | -4.01 / -15.36 | -6.03 / -3.94 | -3.00 / -3.39 |
| 1019 Hz | 0.80 / -1.76 | 1.08 / 1.06 | 3.90 / 2.23 |
| 19670 Hz | -7.07 / -16.08 | -12.24 / 4.20 | -5.10 / 4.21 |

## Differences and suggested corrections

- The raw text is SPL in dB, while the chart shows relative response. For
  `1 L Jan 3` and `L 1 Dec 26` at 1000.122070 Hz the exports show 82.142 and
  70.022 dB. Subtracting session references 74.413165 and 67.218847 dB gives
  7.729 and 2.803 dB in the single-location map data, after rounding. The raw
  difference is -12.120 dB and the normalized difference is about -4.926 dB.
  This is intentional. Keep the relative label prominent and consider exposing
  the raw sample and reference in a technical readout.
- The chart averages samples in 180 log-frequency bins and then averages ten
  locations. Individual map frequencies use nearest raw samples for L/R.
  L+R map frequencies use the nearest predicted display bin. A point or bin
  therefore need not equal a single REW text row. Label the bin range and
  method in the readout to make comparisons reproducible.
- Map range summaries average linear power with log-frequency weighting.
  The chart averages dB samples within bins. These are different summaries.
  Explain the weighting beside the range selector and distinguish the shared
  seating-median color scale from the session reference used for normalization.
- L+R is a coherent mono prediction. Only location 1 in each session was
  checked against a REW sum. The documented largest non-null errors are
  1.821 dB (old) and 1.806 dB (new); the other 18 pairs lack individual REW
  sum checks. Keep the prediction label and surface this limitation near the
  default view. Obtain additional REW sums if tighter confidence is needed.
- The heatmap is an estimate based on sparse points, with optional symmetry.
  Seating outlines and plan coordinates are approximate. The soundboard point
  is excluded from the seating surface and its scale. Preserve the estimate
  warning and consider measured points as the default for verification.
- The methodology says vertical scales stay fixed across range selections,
  while the chart currently fits the displayed series after range filtering.
  Align the documentation with the current behavior or explicitly choose a
  fixed scale if cross-range visual comparison is important.

## Original REW files

Both MDAT SHA-256 hashes match the inventory in `DATA_AUDIT.md`. The files have
the Java serialization header and candidate measurement names. Numeric MDAT
payloads have not been decoded and independently compared. The text exports
are the validated numerical input to the pipeline. A stronger check would
open the original files in REW and export selected unsmoothed SPL/phase and
RT60 rows again, comparing them with the checked-in exports. Preserve the
original files unchanged. REW's calculated clarity and decay values have not
been independently recomputed from impulse responses.
