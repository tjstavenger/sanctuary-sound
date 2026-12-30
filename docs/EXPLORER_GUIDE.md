# Sanctuary Sound Explorer guide

The explorer compares measurements from the old and new sanctuary systems. Start with the chart to see tonal balance, then use the floor plan to explore differences across seats.

## Reading the chart

Left and Right show each speaker separately. New L+R uses measurements made
with both speakers playing on December 29. Old L+R is a prediction for
identical mono input, calculated from the separate speakers’ pressures and
phases. The old calculation was checked against REW at location 1. Changed
gain, polarity, timing or room conditions can change the result. Stereo
content can behave differently.

Old and New show session summaries. Compare shows both, and Difference subtracts Old from New. A positive difference means New is higher. The lines summarize locations independently and can hide seat-to-seat variation. The L+R response selector can show one location in either session.

Frequency response shows tonal balance. Each session uses a shared reference based on 500–2,000 Hz. Playback levels may have differed, so these curves cannot establish which system was louder. See the [chart methodology](COMPARISON_WEBSITE.md) for averaging and display details.

## Frequency ranges

Bass contributes warmth and weight, midrange carries much of the body of voices and instruments, and treble adds brightness and detail. These broad listening categories depend on the source and room. Speech sounds span multiple frequencies and change over time. Individual letters do not map to single bands. See the [ASHA review of high-frequency speech energy](https://pubs.asha.org/doi/10.1044/2020_PERSP-20-00075).

Speech (250 Hz–8 kHz) focuses on voice body and consonant detail above the microphone high-pass cutoff. It shows relative frequency response and cannot measure speech intelligibility.

## Clarity and decay

C50 compares energy in the first 50 milliseconds with later energy. Early sound includes direct sound and early reflections. At 0 dB the two are equal. Speech understanding also depends on noise, hearing and the voice, so C50 alone cannot establish intelligibility.

T20 estimates reverberation time from part of the decay. The chart shows a band only when all ten measurements have positive T20 and an absolute fit correlation of at least 0.95. This screening does not guarantee an accurate fit. New L+R clarity and decay use REW measurements. Old L+R clarity and decay are unavailable.

See the REW [SPL and phase guide](https://www.roomeqwizard.com/betahelp/help/html/graph_splphase.html) and [filtered impulse response guide](https://www.roomeqwizard.com/betahelp/help/html/graph_filteredir.html).

## Floor plan

The front is at the top. Numbered markers identify measurement locations; select one to see its value. The plan is simplified. Circles show measured values and squares show calculated values or differences. Blue is lower and red is higher on the selected scale. Yellow is the median of the available seating locations for the selected session, speaker, measurement and frequency. Each selection has its own scale, so compare patterns of variation and read the legend for numeric values. Individual relative-response frequencies use 1/6-octave power averaging.

The estimated heatmap uses nearby points to estimate values across the marked seating sections. Estimates beyond the outermost points are especially uncertain. L+R interference can change rapidly between seats, making its heatmap particularly uncertain.

Room symmetry optionally adds mirrored estimates, shown as dashed diamonds. This assumes similar acoustics and speaker behavior on both sides. Actual measurements take priority. Differences use operator-confirmed matching locations across sessions.

Frequency-range maps summarize relative level across the selected range with equal weight per octave. The map excludes frequencies below 150 Hz because the microphone channels use a 150 Hz high-pass filter. The full range retains frequencies up to 20,000 Hz. They cannot predict the loudness of speech or music without a source spectrum and calibrated playback levels. See the [chart methodology](COMPARISON_WEBSITE.md) for calculation details.

For dB maps, the legend shows offsets from the yellow median of 0.0 dB.
Blue shows the lowest offset and red the highest. Heatmap hovers show only
the point's offset from the median, matching the legend. Selected-point
readouts retain the selected metric's value and its offset. Values beyond the
color range are labeled in selected-point readouts; their colors are clipped
to the nearest endpoint. Decay maps use seconds in the legend.

## Explore the data

- [Processed data and format](DATA_FORMAT.md)
- [Processed measurement files](../data/processed/)
- [Original REW files](../source-data/rew/)
- [Floor plans and location notes](../source-data/floorplan/)
