# Sanctuary Sound Explorer guide

The explorer compares measurements from the old and new sanctuary systems. Start with the chart to see tonal balance, then use the floor plan to explore differences across seats.
By default, the chart opens in New view with the Speech range, and the floor
plan opens in New view with the Speech range. The Old data remains available,
but it is historical and is not treated as a fresh or corrected measurement.

## Reading the chart

Left and Right show measured single-speaker responses. New L+R is measured
directly with both speakers playing on December 29, 2026. Old L+R is a
prediction from the January 3, 2026 Old Left and Right measurements for
identical mono input, calculated from their pressures and phases. The Old
session is historical and cannot be remeasured or corrected. Its conditions
may not match the New session; playback/calibration may have differed, so
cross-session results do not establish absolute loudness. The Old calculation
was checked against REW at location 1. Changed gain, polarity, timing or room
conditions can change the prediction. Stereo content can behave differently.

The Location selector defaults to All locations (average). For frequency
response, choose 1–10 to inspect an individual measurement. Compare shows the
Old and New response at that same confirmed physical location; Difference is
New minus Old there. All locations keeps the ten-measurement session summary.
Left and Right summaries average their own ten measured responses. New L+R
averages its ten direct measurements; Old L+R averages ten per-location
predictions calculated from the Old Left and Right pressures and phases.
Above zero in Difference means the New relative response is higher; below
zero means it is lower. These are relative-response differences, not absolute
playback loudness. Individual curves are binned directly from each raw REW
export using the chart display method, not REW's own smoothing. C50 and T20
remain ten-location summaries.

Frequency response shows tonal balance. Each session uses a shared reference based on 500–2,000 Hz. Chart and floor-map frequency summaries use log-frequency weighted power means and exclude frequencies below 150 Hz because the microphone channels use a 150 Hz high-pass filter. Playback levels may have differed, so these curves cannot establish which system was louder. See the [chart methodology](COMPARISON_WEBSITE.md) for averaging and display details.

The optional 1/3-octave table gives a compact view of the selected response.
It summarizes chart bins from 200 Hz through 16 kHz; unavailable bins are not
filled in. Expand the technical-detail table to see the individual chart bins.
These are display summaries, not additional measurements.

Within-sweep spread describes how much the response changes from frequency to
frequency inside an individual measurement sweep. Its table summarizes the
ten locations for each speaker and session; it is not a seat-to-seat
comparison. Broad tonal tilt affects spread, but this statistic does not say
whether that tonal balance is desirable, so lower spread is not automatically
better. The floor-plan seat-to-seat range is a separate spatial summary.

## Frequency ranges

Bass contributes warmth and weight, midrange carries much of the body of voices and instruments, and treble adds brightness and detail. These broad listening categories depend on the source and room. Speech sounds span multiple frequencies and change over time. Individual letters do not map to single bands. See the [ASHA review of high-frequency speech energy](https://pubs.asha.org/doi/10.1044/2020_PERSP-20-00075).

Speech (250 Hz–8 kHz) focuses on voice body and consonant detail above the microphone high-pass cutoff. It shows relative frequency response and cannot measure speech intelligibility. The chart reports the rounded frequency limits of the measured-bin centers it displays; those centers may not land exactly on the preset endpoints.

## Clarity and decay

C50 compares energy in the first 50 milliseconds with later energy. Early sound includes direct sound and early reflections. At 0 dB the two are equal. In Difference view, values are New minus Old: above zero means New C50 is higher, below zero means it is lower, and zero means no change. Old Right and Old/New C50 comparisons use the historical January 3 Old session, which cannot be remeasured or corrected; playback/calibration may have differed. Speech understanding also depends on noise, hearing and the voice, so C50 alone cannot establish intelligibility or overall sound quality.

T20 estimates reverberation time from part of the decay. A higher value means a longer decay estimate, not necessarily better or worse sound. In Difference view, values are New minus Old: above zero means New has a longer estimate, below zero a shorter one, and zero no change. The chart shows a band only when all ten measurements have positive T20 and an absolute fit correlation of at least 0.95. This screening does not guarantee an accurate fit; gaps indicate missing values or unreliable fits, not zero. C50 and T20 use recorded REW bands, so the frequency-response range presets do not apply. New L+R clarity and decay use direct REW measurements. Old L+R clarity and decay are unavailable because the SPL pressure-sum prediction does not calculate combined clarity or decay. Neither metric alone establishes speech intelligibility or overall sound quality.

See the REW [SPL and phase guide](https://www.roomeqwizard.com/betahelp/help/html/graph_splphase.html) and [filtered impulse response guide](https://www.roomeqwizard.com/betahelp/help/html/graph_filteredir.html).

## Floor plan

The front is at the top. Numbered markers identify measurement locations;
select one to see its value. The plan is simplified. Circles show measured
values, squares show calculated values or differences, and outlined dashed
diamonds show mirrored estimates. A mirrored estimate uses the opposite
speaker's value from the same numbered measurement point, reflected across
the plan centerline; it does not represent a measurement from the opposite
side of the room. Blue is lower and red is higher on the selected scale.
For relative response, yellow is the median of available seating locations
for the selected session, speaker and frequency. C50 and T20 maps use a
blue-neutral-red scale with text labels for lower/higher C50 or shorter/longer
decay estimates; the neutral center is the selection median. Neither
direction is inherently better or worse. Individual relative-response
frequencies use 1/6-octave power averaging.

The seat-to-seat range summarizes the selected values at seating locations
1–9 as a minimum, maximum and total span. It shows how many of the nine
locations have valid values; missing data is not filled with zero. Point 10 is
a separate measurement near the Tech alcove, not a seating location, and is
excluded from seating-area colors and the seat-to-seat range. The summary uses
measured point values, never mirrored or interpolated estimates; historical
Old L+R is explicitly labeled as a prediction. Relative-response values are
normalized, not absolute loudness, and a small range alone does not establish
sound quality or speech intelligibility.

The estimated heatmap uses nearby points to estimate values across the marked seating sections. Estimates beyond the outermost points are especially uncertain. L+R interference can change rapidly between seats, making its heatmap particularly uncertain.

Room symmetry optionally adds mirrored estimates, shown as dashed diamonds. This assumes similar acoustics and speaker behavior on both sides. Actual measurements take priority. Differences use operator-confirmed matching locations across sessions.

Frequency-range maps summarize relative level across the selected range with equal weight per octave. The map excludes frequencies below 150 Hz because the microphone channels use a 150 Hz high-pass filter. The full range extends to the highest available sample, approximately 19,999.88 Hz (nominally 20 kHz). They cannot predict the loudness of speech or music without a source spectrum and calibrated playback levels. See the [chart methodology](COMPARISON_WEBSITE.md) for calculation details.

Relative-response maps use the same fixed color range for every session,
speaker and frequency/range: -3 to +3 dB from the yellow median. SPL
Difference maps use fixed -3 to +3 dB around zero, with yellow marking no
difference. C50 and T20 Difference maps use a neutral center for zero, with
blue and red showing opposite directions; labels identify lower/higher C50
or shorter/longer T20 estimates relative to Old. Their session maps retain
selection-specific scales centered on the median. Colors describe direction,
not whether a result is better or worse. Numeric values and marker shapes
remain available, so color is not the only cue. Values outside scale limits
use the nearest endpoint color. Selected-point readouts flag values beyond the
color range. Heatmap hovers show the point's offset from the median, or from
zero in Difference mode.

## Explore the data

- [Processed data and format](DATA_FORMAT.md)
- [Processed measurement files](../data/processed/)
- [Original REW files](../source-data/rew/)
- [Floor plans and location notes](../source-data/floorplan/)
