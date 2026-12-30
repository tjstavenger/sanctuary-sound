# Acoustic Methodology and Interpretation Guide

This document records the analysis rules for the Lord of Life Sanctuary Sound Explorer. Update it as the REW data audit establishes what is available.

## 1. General principle

Separate:
- Raw measurements exported or extracted from REW.
- Calculated metrics derived from those measurements.
- Normalized comparisons.
- Spatial interpolation.
- Symmetry-assisted estimates.
- Subjective listening/congregation feedback.

Never present an estimate as a measurement.

## 2. SPL and frequency response

SPL/frequency-response plots show how measured level varies with frequency. For this project, the most defensible cross-session use is likely relative frequency-response shape, not absolute loudness, because playback/calibration levels may have differed.

Before comparing old and new:
- Confirm frequency axes and units.
- Use the same frequency range.
- Apply the same smoothing.
- Document the normalization method.
- Check whether normalization removes a constant level offset or otherwise changes interpretation.
- Preserve unnormalized source curves for reference.

A normalized curve can help compare tonal balance, but it does not prove that two systems had the same absolute output. Level-dependent behavior, noise floor, distortion, and other effects may still differ.

## 3. Two different types of variation

### Within-sweep frequency variation
How much the response changes across frequency at one measurement position. Possible summaries include band-limited range, standard deviation, or deviation from a smoothed trend. Select metrics only after inspecting the data and explaining their meaning.

### Spatial variation
How much responses differ among measurement locations at the same frequency or within a frequency band. Possible summaries include range, standard deviation, or percentile spread across the measured positions.

Do not use one term, such as "consistency", without specifying which kind is being discussed.

The website's optional within-sweep spread is the population standard deviation
of the 180 equally weighted log-frequency display-bin levels for each
individual sweep. Each bin is a log-frequency weighted power mean, converted
to dB. The display summarizes the ten resulting deviations with their mean,
minimum and maximum for each speaker and session. It does not calculate
spatial variability. A constant session offset leaves the deviation
unchanged. Broad tonal tilt contributes to the result, and binning reduces
fine detail. A smaller value alone does not establish better sound or speech
intelligibility.

## 4. Clarity

Potential measures include:
- C50: early-to-late energy ratio using a 50 ms division, commonly discussed for speech clarity.
- C80: uses an 80 ms division and is commonly discussed in music-acoustic contexts.
- D50: proportion of energy arriving within the first 50 ms.

Use only metrics actually present or reliably calculated from suitable impulse-response data. Explain the metric in plain language. These values are acoustic indicators, not direct speech-understanding scores. Listener intelligibility also depends on background noise, voice, hearing, content, and other factors.

## 5. Reverberation and decay

Potential measures include:
- EDT (early decay time).
- T20 and T30 (decay estimates extrapolated from portions of the measured decay).
- RT60 (the time for sound to decay by 60 dB, often estimated rather than directly observed).

Use the exact REW metric name and method. Confirm that the measurement quality and decay range support the result. Do not label every decay estimate generically as RT60 if the underlying metric is EDT, T20, or T30.

## 6. Left/right and combined operation

Keep left and right speaker measurements separate. Separate magnitude
responses cannot simply be averaged to predict the response with both
speakers playing, because phase and interference matter. The December 29 New
L+R data are direct measurements made with both speakers operating. The
historical Old L+R response is a separate prediction and may use complex
pressure summation only within its documented validation limits.

## 7. Spatial interpolation

Interpolation estimates values between measured points. It depends on point geometry, density, room boundaries, and the chosen algorithm. It is not a measurement and may be misleading where data are sparse or where acoustic behavior changes sharply.

Requirements:
- Make measured points visible on top of the interpolated surface.
- Label the view as estimated/interpolated.
- Use a clear legend and consistent color scale.
- Avoid implying precision beyond the source data.
- Do not extrapolate outside the supported measurement region without a visible warning.
- Document algorithm and parameters.

## 8. Symmetry

The sanctuary is described as geometrically symmetrical, but symmetry does not guarantee identical acoustic response. Speaker aiming, construction details, furnishings, occupancy, and reflections can create asymmetry. Any mirrored/symmetry-assisted values must be labeled as estimates and kept distinct from actual measurements.

## 9. Subjective observations

Known observations to compare against, not to treat as instrument data:
- Before replacement, front-center, far-left/right, and back seating were perceived as poor for clarity; old speaker coverage was considered uneven.
- Congregation response after replacement has been very positive; speech is reported as considerably easier to understand, coverage more even, and multiple listeners have said "crystal clear."

Use these observations as context and validation questions. Do not claim that REW measurements alone prove the subjective reports.
