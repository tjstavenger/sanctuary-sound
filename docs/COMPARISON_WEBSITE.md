# Comparison website methodology

The local site reads the small checked-in `webapp/comparison-data.json`
derived from `data/processed/measurements.json`. Rebuild it with
`processing/Build-ComparisonData.ps1` after changing processed data.
The source files and full processed curves remain available separately.

## Frequency response

The chart uses 180 equal log-frequency intervals from 150 Hz to the highest
frequency on the shared grid (about 19,999.88 Hz). Each source sample owns the
interval between the geometric midpoints to its neighboring samples. For
each display bin, intersect those sample intervals with the bin, weight each
sample's linear power by the natural-log width of its interval, average the
power, and convert the result to dB. The x coordinate is the geometric center
of each bin. Samples below 150 Hz do not contribute because the microphone
channels use a 150 Hz high-pass filter; the filter may still affect values
above that boundary.

The shared session reference is subtracted from each curve before the ten
locations are averaged with equal weight. Applying the reference before or
after a power mean is equivalent because it is a constant offset. The
reference itself remains the equal-weight session mean of the individual
500–2,000 Hz sample means from the processed dataset. Chart bins are display
summaries, not raw measurements or a claim of equivalence to REW smoothing.

The Location selector defaults to All locations (average). Left and Right
averages retain the ten-location calculation above. Selecting 1–10 displays
that individual measurement, binned directly from its unsmoothed REW export
with the same session reference and log-frequency method. Difference at a
numbered location is New minus Old for that same physical measurement point;
the project owner has confirmed that points 1–10 match between sessions.
Individual C50 and T20 curves are not shown; those controls continue to show
the ten-location summary.

## Compact frequency summary

The optional 1/3-octave table is a compact roll-up of the chart's 180
log-frequency bins for the selected speaker, view, and frequency range. It
uses the nominal 1/3-octave centers from 200 Hz through 16 kHz; the chart's
150 Hz lower analysis boundary and approximately 20 kHz upper boundary do not
cover the complete bands centered at 160 Hz or 20 kHz. Each band is a
log-frequency weighted power mean of the existing chart-bin levels, using the
overlap width in natural-log frequency. This summarizes the displayed curve;
it is not a new measurement, direct reprocessing of the original samples, or
a claim of REW smoothing equivalence.

A band is unavailable if any overlapping chart bin is unavailable; missing
bins are not filled or omitted to create a partial-band result. Frequency
presets select table rows by band center, as they do chart bins. Difference
values are calculated by subtracting the separately summarized Old response
from the New response. The full chart-bin values remain available in the
technical-detail table.

## L+R frequency response

The new session uses the directly measured December 29, 2026 L+R exports at all
ten locations. Their display bins use the same log-frequency weighted power
mean and session reference as L and R. New L+R clarity and T20 use REW export metrics
with the same fit screening as other measurements. Old L+R clarity and decay
measurements are unavailable. The January 3, 2026 Old response remains a
prediction as described below. Legends identify Old L+R as predicted and New
L+R as measured; L+R differences compare a measurement with a prediction.

The Old L+R selection uses the historical Stage 2 vector sum of raw complex
pressures for each within-session pair. The shared session reference is
subtracted after summation. Each display bin applies the same log-frequency
weighted power mean to the resulting response, and each session summary gives
available locations equal weight. A cancellation at one source frequency
contributes zero power; a bin is unavailable only when its total power is
zero. Old and New can also show one location; Difference compares that same
confirmed physical location across sessions.

For the historical old prediction, the public projection includes only pairs marked passed with confirmed
physical reference evidence and an approved frequency range. Only complete
display intervals inside that range are included. Difference requires ten
available locations in each session at the bin. This keeps the two summaries
equally weighted over complete session populations. Coverage is shown in the
chart data. Historical location 1 was checked directly against REW.
With operator confirmation, that calculation was applied to the ten old
pairs. Other old pairs were not individually compared with REW. Difference
requires all ten locations in both sessions.

The January 3 Old session is historical and cannot be remeasured or corrected.
Playback/calibration may have differed between sessions, so comparisons do
not establish absolute loudness. The prediction assumes identical mono input,
shared timing, unchanged gain and polarity, and linear behavior. Routing and
room conditions can change the result. Stereo program material can behave
differently. Session normalization prevents conclusions about absolute loudness.

Rebuild the public projection after rebuilding the processed data. The old
prediction uses the checked-in historical Stage 2 data and validation record.

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-CombinedExplorer.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-CombinedExplorer.ps1
    node tests/Test-CombinedExplorer.js

The projection requires matching passed Stage 1 and Stage 2 records,
`physical_reference` set to `confirmed`, and `usable_range_hz` as a
two-number inclusive interval. Evidence must be reviewed before those
records are changed. The historical validation and derived files support the
Old prediction only in the current app. No New prediction is generated: New
L+R remains sourced from the direct December 29, 2026 REW measurements. RMS
and vector averages remain diagnostic only.

The reference is shared by both speakers within a session and is based on
500–2000 Hz. Playback and calibration levels may differ, so these curves
describe relative shape. Averaging dB values here summarizes curves and
does not predict two speakers playing together.

## Within-sweep spread

The optional summary calculates the population standard deviation across the
180 unrounded display-bin levels for each individual sweep. Each bin uses the
same log-frequency weighted power mean as the chart, and bins receive equal weight.
For each speaker and session, the dataset stores the mean, minimum and maximum
of the ten deviations in dB, rounded to three decimals. The table displays one
decimal and the new-minus-old difference of the stored means. This describes
how much response level varies from frequency to frequency within a sweep,
including broad tonal tilt. It summarizes each of the ten measurement
locations separately before reporting the mean, minimum and maximum; it does
not measure differences between seats. A lower spread is not automatically
better sound: broad tonal tilt affects the spread, but the statistic does not
say whether that tonal balance is desirable. Constant offsets do not affect
the deviation, and the statistic does not establish sound quality.

## Optional frequency exploration

The frequency-response chart can display the full range, three teaching
ranges, or the Speech preset (250 Hz–8 kHz). Bass is below 250 Hz, midrange is 250 Hz to below 2,000 Hz,
and treble is 2,000 Hz and above. These are convenient listening categories,
not standardized acoustic bands. The available measurement range limits the
display. Selection uses the existing display-bin center frequencies, so no
new measurements or interpolated values are introduced. The vertical scale
stays fixed across range selections for a given view type.

Bass can contribute warmth and weight, midrange the body of voices and
instruments, and treble brightness and detail. Descriptions of excess and
deficiency are qualitative and depend on the source, room and listener.
Speech is a practical response view above the microphone high-pass cutoff,
and includes higher-frequency consonant detail. It is not an intelligibility
or STI measurement. Speech sounds span frequencies and change over time. Individual letters
cannot be assigned to one band. See the
[ASHA review of high-frequency speech energy](https://pubs.asha.org/doi/10.1044/2020_PERSP-20-00075).
The [REW SPL and phase guide](https://www.roomeqwizard.com/betahelp/help/html/graph_splphase.html)
and [filtered impulse response guide](https://www.roomeqwizard.com/betahelp/help/html/graph_filteredir.html)
describe the measurement views and decay analysis.

## Clarity and decay

C50 is the arithmetic mean of the REW dB values in each one-third-octave
band. T20 is the arithmetic mean of REW T20 values in seconds. A band is
displayed only if all ten values are present. For T20, each value must also
be positive with an absolute REW fit correlation of at least 0.95. This
conservative display filter is a screening heuristic and does not validate
the acoustic fit. Gaps indicate unavailable bands. REW's T60M is unavailable
and is not displayed.

## Differences and limitations

Difference is the New session mean minus the Old session mean at the same
frequency or band. Above zero means the New value is higher; below zero means
it is lower. A difference is unavailable if either summary is missing. SPL,
C50, and T20 Difference charts have a visually distinct zero line for no
change. The C50 session views also show zero, where early and later sound
energy are equal. The chart fits its vertical bounds to the displayed series,
with rounded ticks and padding. Frequency tick labels include Hz or kHz.
The displayed frequency limits are rounded frequency-bin centers; the Speech
preset selects centers from 250 Hz through 8 kHz, so its actual displayed
endpoints can fall inside those limits. C50 and T20 use their recorded REW
bands and do not support the frequency-response presets. Old L+R C50 and T20
are unavailable because the SPL pressure-sum prediction does not calculate
combined clarity or decay; New L+R metrics are direct measurements.
Gaps mark missing values or unreliable T20 fits, not zero. Measurements are
summarized independently, without pairing numbered positions. Left and right
are never combined. Averages can conceal variation between locations.

C50 describes early versus late energy and cannot establish speech
intelligibility or overall sound quality. Higher T20 means a longer decay
estimate, not necessarily better or worse sound; T20 alone does not establish
speech intelligibility or overall sound quality. T20 extrapolates a portion
of the decay and fit quality varies. The floor plan defaults to an estimated
heatmap and also offers measured points.

## Value readouts

The chart readout selects the nearest displayed frequency bin on the logarithmic
axis. Compare shows both Old and New values, including unavailable values where
appropriate. Other views show their displayed series. Focus the chart and use
the arrow keys to move between bins, or Home and End to reach the endpoints.

## Seat-to-seat range

The floor-plan summary reports the minimum and maximum available values and
their span (maximum minus minimum) across actual seating locations 1–9 for the
selected speaker, session, metric and frequency or range. It reports the
number of valid seating values out of nine; unavailable values are omitted and
never treated as zero. Point 10, near the Tech alcove, is not a seating
location and is excluded.

The calculation reads the selected point values directly and does not include
mirrored or interpolated estimates. Point 10 is the separate measurement near
the Tech alcove, not a seating location, and is excluded from both seating-area
scales and the seat-to-seat range. Old L+R SPL is a calculated prediction;
New L+R SPL is measured directly. L+R difference values compare the measured
New response with the predicted Old response. Difference selections use New
minus Old at confirmed matching locations. SPL range values are normalized
relative-response dB, selected individual SPL frequencies use the documented
1/6-octave power average, C50 values are in dB and T20 values are in seconds.
Relative response is not absolute playback loudness. A small span does not
establish sound quality or speech intelligibility; C50 and T20 also have the
limitations described above.

The floor plan shows the value at a numbered marker first. Circles identify
measured values; squares identify calculated predictions or differences; and
outlined dashed diamonds identify mirrored estimates. A mirrored estimate
uses the opposite speaker's value from the same numbered measurement point,
reflected across the plan centerline; it is not a measurement from the
opposite side of the room. Over the seating areas, estimated mode reports the
inverse-distance estimate at the pointer position. Outside the sample hull it
is labeled extrapolated. Mirrored markers and L+R predictions retain their
distinct labels. Readouts show the selected metric's value. Each selection
has its own color scale. SPL keeps its blue-cyan-yellow-orange-red scale. C50
and T20 use a blue-neutral-red diverging scale with metric-specific endpoint
labels: lower/higher C50, or shorter/longer T20 estimates. Difference maps
label the endpoints relative to Old and center the scale on no change. C50
direction describes early sound relative to later sound; T20 direction
describes decay duration. Neither direction is inherently better or worse,
and color does not establish sound quality or intelligibility. Numeric values
and marker shapes remain visible, so color is not the only cue. The rendered
surface uses 10-pixel cells, so the continuous pointer estimate may differ
slightly from the cell color. In measured-points mode only markers have
readouts.

## Local checks

Run the commands in the README. The preview URL includes a repository-style
subdirectory so relative links can be checked before the publication
milestone. The preview server binds to the local loopback interface.

## Floor-plan measurement locations

The simplified SVG outline follows the original blueprint geometry and omits
outdated seating. Coordinates in webapp/floor-locations.json use the annotated
image's pixel coordinates, measured from its top left. The numbered locations
follow source-data/floorplan/locations.txt and the annotated image. Left and
right labels show the annotated speaker positions. The numbered points mark
actual measurement locations. The project operator confirmed that the ten numbered December 29 locations
are the exact same physical locations used for the previous measurements and
that the exact same equipment was used. The numbered matches are therefore
confirmed for cross-session floor-map differences. Difference maps are enabled
when the complete mapping loads.

Floor-map Difference views use a symmetric scale centered on zero. SPL uses
yellow for no difference, blue for negative differences and red for positive
differences. C50 and T20 use a neutral center with blue/red opposite-direction
cues; their labels specify lower/higher C50 or shorter/longer T20 estimates
relative to Old. Session C50/T20 maps center on the selected median, while
SPL maps retain their established yellow-centered scale. These colors show
measurement direction only, not whether one result is preferable.

For a reviewed mapping, set `placement_status` and
`physical_mapping.status` to `confirmed` in floor-locations.json, record
the evidence in `physical_mapping.evidence`, and list one match per plan
point with `point`, `old_number` and `new_number`. Each number must occur
once in its respective column. The mapping applies to both speakers within
each session. A matching number alone is insufficient evidence. Differences
are New minus Old at the confirmed location, with symmetric color bounds.
The current mapping records the operator's confirmation. Location accuracy
is sufficient for this application and does not imply survey precision.

Four dashed seating-area outlines are traced from the annotated plan in the
same pixel coordinate system. They identify the left, left-center, right-center
and right seating sections. They are orientation aids and do not establish
measurement pairing or exact seating boundaries. The soundboard alcove lies
outside the four sections.

Rebuild with `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-FloorData.ps1`.
Run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-FloorData.ps1`.
Relative response at an individual frequency uses a centered 1/6-octave
power average of the unsmoothed export and subtracts the session reference.
The band edges are center / 2^(1/12) and center * 2^(1/12). Sample intervals
are weighted by log frequency as in the range summaries below. This is a
power-averaged approximation to REW smoothing. Agreement with REW's own
1/6-octave display has not been independently validated.
C50 and T20 use the selected REW band. T20 requires a positive value and
absolute fit correlation of at least 0.95. Gray indicates unavailable data.
Circles show measured-data summaries. L+R squares show calculated predictions
from complex sums on the original grid, requiring approval over the entire
smoothing band. C50 and T20 are unavailable for L+R until a combined
impulse-response workflow is separately validated.

## Optional spatial estimates

The estimated view uses inverse-distance weighting with power 2 in the
annotated plan's pixel coordinates. Each available point contributes in
proportion to 1 / distance squared. At a measured coordinate its value is
returned directly. The method is simple and gives nearby locations more
influence with this sparse, irregular layout. It estimates the displayed
numeric metric, including dB values, rather than modeling sound propagation.

The surface is drawn on a 10-pixel grid and clipped to the four marked seating
sections and the room outline. It extends beyond the convex hull of available
points to cover the sections. Values outside that hull are extrapolated and
are especially uncertain. A surface is unavailable when fewer than three
non-collinear points have values. Missing points are excluded from the
calculation and remain gray markers. The same blue–cyan–yellow–orange–red color
scale is used in both display modes for the current selection. Markers remain
visible above the surface.

The surface is a visual estimate, especially uncertain in gaps and beyond
the outermost measurements. It cannot capture local reflections or rapid frequency-dependent
changes. Cross-session measurement matching is operator-confirmed. No symmetry
assumptions are used. Predicted L+R interference can
change rapidly between seats, making its interpolated surface particularly
uncertain. Spatial differences require confirmed mapping and values in both
sessions. The current mapping remains unconfirmed.

Run the JavaScript checks from the repository root with
`node tests/Test-Interpolation.js` and `node tests/Test-Comparison.js` when
Node.js is installed.
Run `node tests/Test-CombinedFloor.js` for the spatial prediction and mapping
checks. Synthetic fixtures exercise approved cases without altering evidence.

## Frequency range maps

Choose Bass (150–250 Hz), Midrange (250–2,000 Hz), Treble (2,000–8,000 Hz),
Speech (250–8,000 Hz), or Full range (150–20,000 Hz) under frequency or range. The effective upper
limit is approximately 19,999.88 Hz. Full includes frequencies above 8,000 Hz.
The SPL comparison chart uses the same individual frequencies (500, 1,000,
2,000, 4,000, and 8,000 Hz) and range bands as the floor-plan control. Individual
chart selections retain the 1/6-octave center convention used by the floor map.

The microphone channels have a 150 Hz high-pass filter. Chart and floor-map
frequency summaries share this 150 Hz lower analysis boundary so the
filter's low-frequency roll-off does not dominate the interpretation of
system coverage. The cutoff is practical, and the filter may still affect
values above it. Raw measurements remain unchanged. Individual map frequencies
start at 500 Hz. The 500–2,000 Hz session reference is unchanged.
The individual frequency choices remain available. Clarity and decay use
individual REW bands only.

Each location is summarized before spatial estimation using the same sample
intervals and log-frequency power weighting as the chart. Each unsmoothed
sample represents the interval between adjacent geometric midpoints, clipped
to the measured endpoints, the 150 Hz cutoff, and the requested band. Its
weight is the natural log of the interval's upper-to-lower frequency ratio.
Shared edges have zero width.
The summary is 10 log10(sum(weight × 10^(SPL/10)) / sum(weight)), with the
shared session reference subtracted. Subtracting the reference before averaging
power gives the same result. Missing required samples make the band unavailable;
true cancellation contributes zero power, and an all-zero band has no dB value.
The generated band metadata records the effective limits and number of
shared grid samples with positive weight. A numeric result requires full
coverage of those samples.
L+R sums complex pressures on the original grid first and requires approval
over the entire effective band. The same modeled-pair approval applies.

Relative-response maps use a fixed color window of +/-3 dB from the median
of available seating-area measurements. New-minus-Old response maps use fixed
-3 to +3 dB bounds around zero. These scales are consistent across response
sessions, speakers and frequencies/ranges. Values outside the window are
clipped to the nearest endpoint color and identified in point readouts.
Interpolated and mirrored values do not contribute to the median. L+R uses
only available approved predictions. Locations outside the four outlined
seating areas remain available as markers and in the values table, but do not
contribute to scale calculations or interpolation. Mirrored estimates must
originate from a seating-area point and land within a seating area. The
outlines are approximate plan annotations.

Other metric maps retain selection-specific scales: the lowest and highest
available seating-area values define the endpoints, with the median at yellow.
Difference maps for those metrics remain centered on zero with bounds based on
the available differences. Difference maps retain New minus Old and require
confirmed physical matches. Point labels and the table show selected metric
values. Relative response still uses the session reference described above.

For relative-response dB maps, the legend labels show -3.0 dB, 0.0 dB and
+3.0 dB. Yellow is the seating median; blue and red are the fixed low and high
limits. The point readouts retain the selected metric's values and flag values
outside the color window. Decay legends remain in seconds.

The underlying band values are relative levels, not calibrated playback SPL.
These summaries describe coverage across a frequency range. Predicting speech
or music levels requires a source spectrum and calibrated playback levels.
Differences require confirmed physical matches and values in both sessions.
Interpolation remains a spatial estimate of the location summaries.

Rebuild with `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-FloorBands.ps1`.
Run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-FloorBands.ps1`
and `node tests/Test-FloorBands.js` from the repository root.

## Optional room symmetry

The estimated heatmap can include mirrored samples using the default-off
“Use room symmetry” checkbox. The assumed vertical axis is `symmetry.axis_x`
in `webapp/floor-locations.json`, currently 755 plan pixels, midway between
the plotted speakers. This is a modeling assumption, not a surveyed centerline.
For Left, the model reflects Right-speaker values across the axis, and vice
versa. L+R predictions are reflected as L+R. Differences require the existing
confirmed session mapping and values in both sessions. The same assumption is
applied to each selected metric or frequency range.

Measured samples take precedence at identical coordinates. Mirrored samples
are shown as dashed diamonds and listed separately in the values table. They
are not additional measurements. Symmetry assumes matching speaker behavior,
aiming, seating and room acoustics. Reflections and L+R interference may differ
substantially between sides. The option is disabled in measured-points mode.
