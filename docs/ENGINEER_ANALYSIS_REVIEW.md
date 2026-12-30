# Professional Audio Engineering Review — Sanctuary Sound Analysis

## Review disposition and reprioritized backlog

**Disposition review date:** 2026-12-29
**Status definitions:** **Addressed** = implemented and checked; **Partial** = implemented on one view or with remaining work; **Open** = not yet implemented or not yet evidence-verified.

| Finding | Status | Current disposition |
|---|---|---|
| Right-channel electrical bleed / crosstalk | **Addressed for Dec 29 / Partial for Jan 3 and Dec 26** | The operator confirmed the December 29 routing and all ten retake right-channel exports show normal peak variation and plausible T20 values. January 3, 2026 is the unre-measureable historical old-speaker session: retain its weaker right-channel/`C50` caveats and do not overstate old `R` conclusions. December 26 also retains the prior right-channel plateau/routing caveat. |
| Ringing T20 artifacts | **Addressed for Dec 29 and Jan 3 / Open for Dec 26** | All ten December 29 left, right and L+R exports and the January 3 historical exports contain no T20 value below 0.2 s. December 26 retains 13 identified ring-outlier values and still requires physical screening before that historical new-speaker data can support stronger decay conclusions. |
| Difference-map zero centering | **Addressed / P0** | Floor difference maps now use zero as yellow and fixed response differences use ±3 dB around zero. |
| Relative-response floor scaling | **Addressed / P1** | Response maps now use fixed ±3 dB around the selected seating median; Difference maps use fixed ±3 dB around zero. Clipping is identified in readouts. |
| Arithmetic dB vs. power averaging | **Partial / P1** | Floor individual frequencies and bands use log-frequency weighted power averaging. Frequency-chart and normalization definitions still need one consistent, documented smoothing policy. |
| Chart/map range mismatch and HPF handling | **Partial / P1** | The floor map excludes samples below 150 Hz from Bass and Full range summaries. The chart still needs one explicit policy for its 50–20,000 Hz and sub-150 Hz data, and Bass/Full/HPF boundaries should remain visibly consistent. |
| `L+R` prediction and localized phase discrepancies | **Partial / P0-P1** | Pair-review authorization and data exports are implemented, but the complex sum remains method-dependent and the remeasured right-channel evidence has not yet been verified. Do not present it as a measured both-speakers-playing result for Old. |
| Point 10 inclusion mismatch | **Partial / P1** | Seating-only heatmap scales and estimates exclude Point 10, and it remains visible in the map/table. It needs a stronger plain-language "Tech alcove / outside seating scale" label. |
| Contradictory methodology and stale output labels | **Open / P1** | Reconcile remaining contradictions in methodology documents, especially current `combined-stage-2` wording, chart fixed-scale claims, and source/output labels. |
| Spatial consistency metric | **Open / P1-P2** | Add a clear min-to-max or standard-deviation summary for seating locations 1–9, with plain-language units and limitations. This directly answers the project's room-evenness question. |
| Unused stale floor-data single-bin SPL | **Open / P2** | Remove or clearly quarantine single-bin fields that can drift from the 1/6-octave display data. |
| Chart zero reference for SPL and T20 Difference views | **Open / P1** | C50 has a dashed 0 line; SPL and T20 Difference views still need an unmistakable, bold reference line and consistent single-line copy. |
| `ResizeObserver` loop notification | **Open / P1** | The browser console issue remains; move observer-driven sizing so the callback does not mutate the observed chart synchronously. |
| Smoothing and chart binning | **Open / P1-P2** | The chart remains rawer than the floor map. Add one selectable/clearly labeled summary smoothing mode, but retain raw values behind expandable technical detail. |

### Reprioritized work

1. **P0 - Contain historical January 3 uncertainty:** treat January 3 old-right/`C50` and old-system comparisons as historically limited. Do not spend implementation effort trying to remeasure or correct the source that is no longer available.
2. **P0 - Screen December 26 T20 artifacts:** reject or visibly flag ring-outlier values such as `T20 < 0.1 s`, document the rule, and preserve `n/10` availability counts rather than silently producing gaps or zeroes.
3. **P1 - Finish chart/map consistency:** align range and smoothing language, fix chart Difference zero lines, reconcile methodology contradictions, and add the seat-to-seat evenness summary.
4. **P1 - Finish accessibility/comprehension quick wins:** fixed chevrons, Hz labels, endpoints, shape legend, Point 10 explanation, and plain C50/T20 direction hints.
5. **P2 - Present advanced detail safely:** remove stale fields, add a smoothing choice only after the averaging policy is validated, and add optional spatial/coverage detail without changing measured-point honesty.


**Review date:** 2026-12-29  
**Reviewed commit:** `ea71cf3` (`main`)  
**Scope:** Raw REW exports (`source-data/rew/exports/`), processing pipeline (`processing/`), derived/public JSON datasets (`data/`, `webapp/*.json`), web UI rendering (`webapp/`), and methodology docs (`docs/`).  
**Code changes made:** None (review findings only).

---

## Executive Summary

The codebase is clean, reproducible, well-tested against its own invariants, and mathematically faithful in passing data from `measurements.json` through `ComparisonBins.cs` to `comparison-data.json` (**max discrepancy: `0.000 dB`**). However, an end-to-end acoustic engineering audit uncovered **three critical data-validity and calculation issues** that materially affect conclusions shown on the website, alongside several moderate methodology, consistency, and documentation defects.

| Severity | Finding | Primary Impact |
| --- | --- | --- |
| **Critical** | Right (`R`) channel measurements show strong forensic evidence of direct electrical signal bleed/crosstalk from `LINE_OUT R` (severe in `new`, weaker in `old`) | Corrupts `new R` FR above ~5–6 kHz, `new R` T20 (10–30% low across 1–8 kHz), `new` session normalization (`+3.4 dB` R–L offset), `new L+R` predictions, and `old R` C50 at seats 1–3 |
| **Critical** | 13 filter-ringing `new R` T20 values (`0.002–0.018 s`) pass the `\|r\| ≥ 0.95` filter and are averaged directly into published charts & maps | Drags published `New R` T20 down by **0.10–0.20 s** across 1–8 kHz and collapses the 1 kHz floor-map scale to `0.0–1.2 s` |
| **Critical** | Floor-plan `New − old` Difference maps center yellow (`0.0 dB`) on the **median of the differences** instead of true zero (`0` = no change) | Paints seats that *improved* (e.g., C50 `+0.24 dB` at loc 9, `+0.4 dB` at loc 1) dark blue with negative legend labels (`-2.3 dB`) |
| **High** | Arithmetic dB averaging is used for chart binning (`ComparisonBins.cs`), spatial averaging (`Build-ComparisonData.ps1`), L+R binning (`CombinedDerived.cs`), and normalization (`RewDataBuilder.cs`), while floor maps use log-frequency-weighted power averaging (`FloorBands.cs`) | Introduces a **−1.5 to −2.4 dB mean negative bias** (up to **−9.19 dB** in single bins) and creates two mathematically inconsistent definitions of "Relative response" on the same page |
| **High** | Frequency-range mismatch & HPF asymmetry between chart (`50–20,000 Hz`) and floor map (`150–20,000 Hz`), plus unexplained 150 Hz HPF difference between `Old L` and `New L` | Chart `Full Spectrum`, `Bass`, and `sweep_spread` include sub-150 Hz roll-off; `Old L` is flat down to 70 Hz while `New L` rolls off steeply below 120 Hz |
| **High** | Dynamic auto-scaling stretches sub-1 dB seating variations across the full blue-to-red spectrum | Exaggerates inaudible differences (e.g., `0.50 dB` span in `mid LR old`, `0.66 dB` span in `full LR old`) into dramatic rainbow heatmaps |
| **Medium** | Point 10 (`Soundboard alcove`) is excluded from floor-map scaling/heatmap but weighted equally (10%) in chart averages, normalization, and `sweep_spread` | Mixes a non-seating alcove into congregation-facing session summaries |
| **Medium** | `L+R` complex-sum review leaves 1.81–1.82 dB localized discrepancies unresolved and applies a single-pair check to all 20 pairs without verifying the `R` crosstalk impact | Unmodeled/unverified phase interactions; `1/21`-octave chart binning shows raw comb-filtering fuzz |
| **Medium** | Unused single-FFT-bin SPL values remain in `webapp/floor-data.json` (differing from 1/6-oct smoothed values by up to **30.8 dB**) | Maintenance/drift hazard if referenced directly or used as a fallback |
| **Low–Medium** | Contradictory/stale methodology statements in `docs/COMPARISON_WEBSITE.md` and `docs/COMBINED_STAGE_2_DERIVED.md` | Misleads reviewers and future maintainers |
| **Low** | No spatial consistency metric (seat-to-seat SD, IQR, or min–max range) is displayed anywhere, despite coverage evenness being the project's central question | Misses the core objective stated in `PROJECT_SPEC.md` |

---

## 1. Critical Finding: Evidence of Right-Channel Electrical Bleed / Crosstalk

### December 29 retake check

The operator documented the December 29 routing:

- REW input: **Qu 5&6**;
- the measurement microphone was the only mono signal sent to both input
  channels;
- REW playback: **Qu 1&2**;
- the room microphone that remained active in the earlier measurement was muted.

The December 29 exports do not reproduce the severe December 26 right-channel
signature. Across 10 `R` measurements:

- impulse peak values range from `0.000944` to `0.004243` (13.050 dB peak
  span), rather than the approximately `0.016175–0.016182` plateau seen in
  December 26;
- peak indices are `48000` in 9 of 10 files, with `R 2` at `48003`;
- estimated IR start times remain within approximately `-1.000068` to
  `-0.999948` seconds;
- high-frequency 12–20 kHz SPL averages vary normally by location and channel,
  with `R-L` differences from `-17.60 dB` to `+14.85 dB`;
- no T20 value is below `0.2 s`; the minimum right-channel T20 is `0.370 s`.

This evidence strongly indicates that the retake is free of the previously
observed right-channel plateau and ring-outlier pattern. It is not a direct
waveform review of the three `.mdat` containers and does not prove an absence of
all routing or grounding defects. The checked-in RT60/SPL exports are
authoritative for the website data only to the extent their REW values are
trusted.

### 1.1 Forensic Evidence in Raw REW Exports

Every measurement export header reports:
- `Source: Qu 1&2 (Qu), LINE_IN (Master Volume), R, volume: 0.250`
- `Note: ; Delay ... relative to Acoustic reference played from LINE_OUT R with no timing offset`

Examining the `RT60_*.txt` and SPL headers across all 40 numbered measurements (plus the excluded `R Far Field Dec 26`) reveals a striking anomaly on **`R`** — severe in `new-speakers-2026-12-26`, weaker but present in `old-speakers-2026-01-03`:

| Metric | `new L` (10 seats) | `new R` (10 seats) | `old L` (10 seats) | `old R` (10 seats) |
| --- | --- | --- | --- | --- |
| IR `Peak value` range | `0.00137` – `0.00676` (**5× / 13.9 dB**) | `0.016175` – `0.016182` (**±0.02% / 0.004 dB!**) | `0.00299` – `0.02215` (**7.4× / 17.4 dB**) | `0.00326` – `0.01616` (`1 R = 0.003265`, `2 R = 0.003270`, `3 R = 0.003410`) |
| IR `Peak index` | `48000` (one at `47997`) | `48000` (10/10) | `47998` – `48002` | `48000` (one at `47998`) |
| IR `Start time` (s) | `-0.9529` to `-0.9931` | **`-1.000000` (10/10)** | `-0.9506` to `-1.0098` | `1 R: -1.000000`, `2 R: -1.000000`, `3 R: -1.000004`, `4–10 R: -0.99991` to `-1.000006` |
| Header `measurement signal peak level` | `-29.0` to `-29.8 dBFS` | **`-25.7` to `-25.9 dBFS` (0.2 dB span!)** | `-23.4` to `-24.9 dBFS` | `-23.2` to `-24.7 dBFS` |
| Estimated IR delay (ms) | `+6.80` to `+46.95` | **`-0.0113` to `-0.0118` (10/10)** | `-9.87` to `+21.52` | `1 R: -0.0177`, `2 R: -0.0180`, `3–10 R: -12.94` to `-36.89` |
| `500–2000 Hz` mean SPL (dB) | `65.519` (span `5.619`) | `68.919` (span `1.519`) | `75.082` (span `3.562`) | `73.744` (span `3.903`) |

> **Why this points to direct electrical bleed (not normal room acoustics):**  
> In `new R`, moving the measurement microphone across the entire sanctuary — from front left (seat 1) to the soundboard alcove (seat 10, >40 ms further away acoustically) — changes the IR peak amplitude by only **0.004 dB** (`0.016180` vs `0.016181`) and keeps the peak locked at sample index `48000` (`t = 0.000 ms`, `delay = -0.0115 ms`). This is consistent with a constant-amplitude electrical leakage/crosstalk path from `LINE_OUT R` (or the mixer's R output bus) back into the Qu `LINE_IN` measurement input. Because `R Far Field Dec 26` also exhibits `Peak = 0.019150` at index `48000` and `T20 = 0.003 s` at 6.3–10 kHz, the leakage affected the entire December 26 session.  
> **Note:** The exact physical wiring/routing mechanism cannot be proven from text exports alone; inspect the actual impulse response waveforms in `new-speakers-2026-12-26.mdat` and `old-speakers-2026-01-03.mdat` (plus mixer routing/cabling) in REW to confirm.

### 1.2 Signature in Frequency Response (High-Frequency Flattening)

At high frequencies where speaker off-axis response and room absorption normally cause steep roll-off and large seat-to-seat variation, `new R` becomes **unnaturally flat, loud, and spatially uniform**:

| Band / Range | `old L` | `old R` | `new L` | `new R` |
| --- | ---: | ---: | ---: | ---: |
| 1/3-oct rel. SPL @ `10 kHz` (SD) | `-2.58 dB` (`2.96`) | `-6.36 dB` (`3.34`) | `-5.26 dB` (`2.79`) | **`+1.59 dB` (`0.70`)** |
| 1/3-oct rel. SPL @ `12.5 kHz` (SD) | `-2.23 dB` (`3.61`) | `-6.08 dB` (`3.63`) | `-8.15 dB` (`3.34`) | **`+1.61 dB` (`0.50`)** |
| 1/3-oct rel. SPL @ `16 kHz` (SD) | `-8.31 dB` (`4.98`) | `-12.44 dB` (`2.96`) | `-9.80 dB` (`5.90`) | **`+2.49 dB` (`0.30`)** |
| Raw single-bin span @ `19 kHz` | — | — | `37.31–63.00 dB` (**`25.69 dB`**) | **`69.88–72.13 dB` (`2.25 dB`)** |
| Mean `\|loc 1 − loc 10\|`, `12–20 kHz` | — | — | `21.71 dB` | **`1.71 dB`** |

Phase at 15–19.5 kHz confirms near-zero-delay coherence across opposite ends of the room (`new R 1` vs `new R 10`: `-6.7°` vs `-3.7°` at 15 kHz; `-0.4°` vs `+11.0°` at 16 kHz; `+0.1°` vs `+4.9°` at 18 kHz; `+1.0°` vs `+8.0°` at 19 kHz).

As a direct result:
- **`New − Old (R)`** displays a **false `+14.93 dB` boost at 16 kHz** and `+7.95 dB` at 10 kHz.
- **`new R` `sweep_spread`** (`2.6 dB` vs `4.9 dB` on `old R`) appears artificially smoother than every other curve because the bleed flattens the upper octaves.
- **Session normalization bias:** Because `new` normalizes both speakers using the shared average of `new L` (`65.519 dB`) and `new R` (`68.919 dB`), the `+3.40 dB` `R − L` imbalance pulls `new L` down by ~`1.7 dB` relative to its own mid-band mean and pushes `new R` up by ~`1.7 dB`. This creates an apparent **`−2.0 dB` drop in `New − Old (L)`** across 500–2000 Hz even where tonal balance is nearly identical.
- **`new L+R` predictions** sum `new L` (pure acoustic signal, ~`6.8–47.0 ms` delay) with `new R` (acoustic signal + constant `t=0` electrical signal). Every `new L+R` curve and heatmap is therefore contaminated.

### 1.3 Signature in `old R` C50 (Why Far-Left Seats Look Terrible)

In `old R`, the weaker `~0.00326` peak at index `48000` still dominates at far-left seats `1` and `2` (where acoustic arrival from the right speaker is weakest), locking `Start time = -1.000000 s` (`delay = -0.018 ms`). Because REW computes `C50` relative to `t = 0` (`index 48000`), pushing the acoustic direct sound late into (or near the edge of) the 50 ms window severely depresses `old R` `C50` at seats 1–3:

| Seat | `old L` C50 @ `2 kHz` | `old R` C50 @ `2 kHz` | `new L` C50 @ `2 kHz` | `new R` C50 @ `2 kHz` |
| --- | ---: | ---: | ---: | ---: |
| 1 (far left) | `-1.77 dB` | **`-12.87 dB`** | `+6.42 dB` | `+3.78 dB` |
| 2 (far left) | `+0.44 dB` | **`-12.30 dB`** | `+6.56 dB` | `+2.23 dB` |
| 3 (left center, front) | `+4.92 dB` | **`-8.01 dB`** | `+4.26 dB` | `+4.53 dB` |
| 9 (right, middle) | `-0.10 dB` | `+7.57 dB` | `+4.43 dB` | `+7.72 dB` |

Also note that in `new R` the electrical impulse at `t = 0` can *artificially inflate* `C50` and `D50` (early energy is boosted relative to room reverb). Cross-session `R` clarity comparisons (`New − Old`) should be **withheld or heavily flagged** until the IR waveforms are inspected inside REW.

---

## 2. Critical Finding: Bandpass-Filter-Ringing `T20` Artifacts Passing `|r| ≥ 0.95`

`processing/Build-ComparisonData.ps1` and `processing/Build-FloorData.ps1` filter REW `T20` values using only:
```powershell
$_.t20_s -gt 0 -and $null -ne $_.t20_r -and [math]::Abs($_.t20_r) -ge 0.95
```

There is **no physical lower bound** on `T20` (and no check against `TS` or `EDT`). When an impulse response is dominated by a pure Dirac-like electrical spike, REW's 1/3-octave analysis bandpass filter rings down with a constant number of cycles: **`f × T20 ≈ 16–20`** (i.e., `T20 = 0.018 s` at 1 kHz down to `0.002 s` at 10 kHz), with Pearson correlation `r ≈ -0.950 to -0.953` — just barely passing `|r| ≥ 0.95`!

### Complete List of `T20 < 0.2 s` Artifacts in `data/processed/measurements.json`

| Measurement | Band (Hz) | `T20` (s) | `r` | Passes `\|r\| ≥ 0.95`? | `f × T20` | `TS` (s) |
| --- | ---: | ---: | ---: | :---: | ---: | ---: |
| `new-R-2` | 1000 | 0.018 | -0.953 | **YES (published)** | 18.0 | 0.003 |
| `new-R-2` | 1250 | 0.016 | -0.950 | **YES (published)** | 20.0 | 0.003 |
| `new-R-2` | 1600 | 0.012 | -0.952 | **YES (published)** | 19.2 | 0.002 |
| `new-R-5` | 2000 | 0.010 | -0.952 | **YES (published)** | 20.0 | 0.002 |
| `new-R-2` | 2500 | 0.008 | -0.950 | **YES (published)** | 20.0 | 0.001 |
| `new-R-2` | 3150 | 0.006 | -0.950 | **YES (published)** | 18.9 | 0.001 |
| `new-R-2` | 4000 | 0.005 | -0.953 | **YES (published)** | 20.0 | 0.001 |
| `new-R-2` | 5000 | 0.004 | -0.951 | **YES (published)** | 20.0 | 0.001 |
| `new-R-1` | 6300 | 0.003 | -0.952 | **YES (published)** | 18.9 | 0.001 |
| `new-R-2` | 6300 | 0.003 | -0.952 | **YES (published)** | 18.9 | 0.001 |
| `new-R-1` | 8000 | 0.002 | -0.950 | **YES (published)** | 16.0 | 0.000 |
| `new-R-2` | 8000 | 0.002 | -0.950 | **YES (published)** | 16.0 | 0.000 |
| `new-R-5` | 8000 | 0.002 | -0.950 | **YES (published)** | 16.0 | 0.000 |
| `new-R-1, 2, 5` | 10000 | 0.002 | -0.948 | No (filtered out) | 20.0 | 0.000 |
| `new-R-1, 2, 4, 5, 8` | full | 0.012 | -0.862 to -0.869 | No (not plotted) | — | 0.000 |

### Impact on Published `New R` T20 Chart (`comparison-data.json`)

| Band (Hz) | `Old R` (all) | `New R` (published) | `New R` (excluding `< 0.1 s`) | Published `New−Old` | Clean `New−Old` | `New L − Old L` (ref) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1000 | 1.189 s | **1.005 s** | 1.115 s | −0.184 s | −0.074 s | −0.062 s |
| 1250 | 1.072 s | **0.916 s** | 1.016 s | −0.156 s | −0.056 s | −0.035 s |
| 1600 | 0.993 s | **0.878 s** | 0.975 s | −0.115 s | −0.019 s | −0.024 s |
| 2000 | 1.128 s | **0.789 s** | 0.875 s | −0.340 s | −0.253 s | −0.282 s |
| 2500 | 0.909 s | **0.743 s** | 0.825 s | −0.166 s | −0.084 s | −0.072 s |
| 3150 | 0.804 s | **0.704 s** | 0.782 s | −0.100 s | −0.022 s | −0.002 s |
| 4000 | 0.768 s | **0.663 s** | 0.736 s | −0.105 s | −0.032 s | −0.103 s |
| 5000 | 0.736 s | **0.599 s** | 0.665 s | −0.137 s | −0.071 s | −0.098 s |
| 6300 | 0.662 s | **0.470 s** | 0.587 s | −0.192 s | −0.075 s | −0.061 s |
| 8000 | 0.551 s | **0.355 s** | 0.506 s | −0.196 s | −0.045 s | −0.054 s |

Zero `T20 < 0.2 s` artifacts occur in `old L`, `old R`, or `new L`. Note also that the **~0.25–0.28 s drop at 2000 Hz** appears consistently in *both* `L` and cleaned `R` — a real physical difference worth inspecting (likely directivity/crossover control or room condition change).

On the floor map (`New / Right / Decay T20 / 1000 Hz`), `new-R-2` (`0.018 s`, rounded to **`0.0 s`**) stretches the blue end of the scale from `0.0` to `1.1 s`, compressing all 9 valid points (`1.045–1.169 s`) into a narrow yellow-to-crimson band.

---

## 3. Critical Finding: Floor-Plan Difference Maps Center Yellow (`0.0 dB`) on the Median, Not Zero

In `webapp/floor.js`, `renderFloor()` calls `floorMedianScale()` for **all** sessions — including `session === 'difference'`. Meanwhile, `floorBounds(values, difference)` (which computes symmetric `[-limit, +limit]` bounds centered on true `0`) is exported as dead code and never called. Furthermore, `docs/COMPARISON_WEBSITE.md` still states:

> "Differences are New minus Old at the confirmed location, with symmetric color bounds."

In reality, for `New − old`, yellow is labeled **`0.0 dB`** but placed at the **median of the differences**:

| Map Selection (`New − old`) | Actual Seating Range | Actual Median | Legend Shown (`blue / yellow / red`) |
| --- | ---: | ---: | --- |
| `C50 · 500 Hz · R` | `+5.40` to `+10.97 dB` | `+7.32 dB` | **`-1.9` / `0.0` / `+3.7 dB`** |
| `C50 · 1000 Hz · L` | `+0.24` to `+5.61 dB` | `+2.54 dB` | **`-2.3` / `0.0` / `+3.1 dB`** |
| `C50 · 1000 Hz · R` | `+2.91` to `+12.71 dB` | `+6.30 dB` | **`-3.4` / `0.0` / `+6.4 dB`** |
| `C50 · 2000 Hz · R` | `+0.15` to `+16.65 dB` | `+5.98 dB` | **`-5.8` / `0.0` / `+10.7 dB`** |
| `C50 · 4000 Hz · R` | `+0.20` to `+12.31 dB` | `+4.75 dB` | **`-4.6` / `0.0` / `+7.6 dB`** |
| `Midrange · R` | `+1.82` to `+2.32 dB` | `+2.04 dB` | **`-0.2` / `0.0` / `+0.3 dB`** |
| `Full range · LR` | `+0.52` to `+1.72 dB` | `+0.81 dB` | **`-0.3` / `0.0` / `+0.9 dB`** |

**Result:** On `C50 1000 Hz Left New − old`, **every single seat improved** (`+0.24` to `+5.61 dB`), yet the map paints seats 1 (`+0.4 dB`) and 9 (`+0.2 dB`) deep blue under a legend reading `-2.3 dB`. Difference maps must use a **diverging scale anchored at true `0`** (no change).

---

## 4. Averaging, Smoothing, and Normalization Audit

### 4.1 Arithmetic dB Mean vs. Power (Energy) Mean

The codebase uses **two incompatible definitions** of "Relative response":

| Component | Algorithm | Frequency Resolution | Weighting | Spatial Combination |
| --- | --- | --- | --- | --- |
| Chart single speaker (`ComparisonBins.cs`, `Build-ComparisonData.ps1`) | **Arithmetic mean of dB** | 180 log bins (`1/20.84` octave) | Equal per FFT sample (linear Hz within bin) | Arithmetic mean of dB across 10 locations |
| Chart `L+R` (`CombinedDerived.cs`, `combined.js`) | **Arithmetic mean of dB** | 180 log bins (`1/20.84` octave) | Equal per FFT sample | Arithmetic mean of dB across 10 locations |
| Session normalization (`RewDataBuilder.cs`) | **Arithmetic mean of dB** | `500–2000 Hz` | Equal per FFT sample (**top octave 1–2 kHz gets 67% weight!**) | Equal mean of 20 curves |
| Floor map individual freq (`FloorBands.cs`) | **Log-weighted power mean** | `1/6` octave | Log-frequency (`ln(f₂/f₁)`) | Per-location before IDW |
| Floor map ranges (`FloorBands.cs`) | **Log-weighted power mean** | Band (`150–250`, `250–2k`, `2k–8k`, `250–8k`, `150–20k`) | Log-frequency (`ln(f₂/f₁)`) | Per-location before IDW |

For unsmoothed room sweeps containing sharp comb-filtering notches (20–40 dB deep), arithmetic averaging of dB values computes the **geometric mean of power**, not acoustic energy. By Jensen's inequality it is systematically biased low (`mean(dB) ≤ 10 log10(mean(10^(dB/10)))`):

| Calculation | Mean Bias (`power − dB`) | Worst Observed Bias |
| --- | ---: | ---: |
| Single-curve 180-bin (`old L` / `old R` / `new L` / `new R`) | `+1.66` / `+1.74` / `+1.59` / `+1.46 dB` | **`+8.14` / `+9.19` / `+7.51` / `+6.51 dB`** |
| `L+R` single-pair 180-bin (`old` / `new`) | `+1.80` / `+1.62 dB` | **`+8.41 dB` @ 69 Hz / `+7.26 dB` @ 175 Hz** |
| 10-location spatial avg (`old L` / `old R` / `new L` / `new R`) | `+0.63` / `+0.63` / `+1.00` / `+0.37 dB` | **`+6.57 dB` @ 16,656 Hz (`new L`)** |
| Normalization `500–2000 Hz` (`old` / `new`) | `+2.173` / `+2.361 dB` (log-wt power vs lin-grid dB) | Constant offset per session |

Note: `combined-stage-2.json` already computes and stores `predicted_sum_mean_relative_power`, yet `Build-CombinedExplorer.ps1` discards it in favor of `predicted_sum_relative_db`.

**Additional binning nuance:** With 180 log-spaced bins across `50.17–19999.88 Hz`, bin 0 (51 Hz) contains only **5 raw FFT samples**, bin 30 (138 Hz) has **13**, bin 90 (1 kHz) has **92**, and bin 179 (19.7 kHz) has **1,787**. That `1/20.84`-octave width is far too narrow for readable room-response comparison — **1/6-octave or 1/3-octave** (or REW-style variable smoothing: finer below 200 Hz, 1/6–1/3 octave above 500 Hz) is standard professional practice.

**Recommendation:** Use **power (RMS) averaging** inside each frequency bin/band (matching `FloorBands.cs` and REW's smoothing/energy averaging), or explicitly document and use the same smoothing convention across both the chart and floor map. Note that for *spatial* averaging across 10 seats, **arithmetic dB mean of already-smoothed curves** is actually a standard acoustic convention in live sound (Smaart/REW "dB Average" preserves perceptually balanced level changes better than energy-weighting hot spots) — just apply power averaging *within* frequency smoothing first, and state the spatial averaging rule clearly!

### 4.2 Normalization Method Audit

`RewDataBuilder.cs` normalizes both sessions by subtracting a single shared scalar (`500–2000 Hz` linear-grid arithmetic dB mean across all 20 curves):
- **Linear-grid weighting skew:** Because FFT bins are linearly spaced (`0.3662 Hz`), `1000–2000 Hz` (~2,730 bins) gets **2× the weight** of `500–1000 Hz` (~1,365 bins). Using log-frequency weighting fixes this (`74.353` vs `74.413 dB` in `old`, `67.376` vs `67.219 dB` in `new` — minor in this dataset, ~`0.06–0.16 dB`, because the mid-band is fairly flat).
- **Cross-channel contamination:** Sharing one scalar across `L` and `R` makes `new L` sensitive to `new R`'s `+3.4 dB` excess level (driven at least in part by the crosstalk issue). Evaluating **per-speaker normalization** (or `L`-only sanity check) clarifies whether tonal balance changed independently of the `R` anomaly.
- **Session level difference:** `old` (`74.41 dB`) is **`7.19 dB` higher** than `new` (`67.22 dB`). Because the mixer/volume was noted as `0.250` in both headers, confirm whether amp gain, speaker sensitivity, or mic preamp gain changed — the current policy of avoiding absolute loudness claims is appropriate and should remain.

### 4.3 `T20` vs `T30` vs `Topt` and `C50` Choice

- REW exports also contain **`T30`**, **`Topt`**, **`EDT`**, **`D50`**, and **`TS`**, yet the UI uses only `T20` and `C50`.
- `Topt` is specifically designed by REW to pick the best-fitting decay segment automatically; checking our audit (`audit.ps1`), `Topt` had **10/10** valid fits at almost every band where `T20` or `T30` had dropouts (e.g., `old R 3150 Hz`: `T20 = 0.000`, `T30 = 0.000`, `Topt = 0.831, r = -0.999`). Note that `Topt` would *still* pick up the `new R` electrical-impulse artifacts (`0.002–0.025 s`), so physical lower-bound screening (e.g., `≥ 0.1 s`, and cross-checking `TS` / `EDT` / IR waveform) is still essential.
- In `comparison-data.json`, a `T20` band is dropped completely unless **all 10/10** locations pass `|r| ≥ 0.95`. This causes awkward visual gaps (e.g., `Old R` drops `63, 80, 125, 160, 3150 Hz` even though 7–9 seats had good fits, leaving an isolated dot at `100 Hz`). Showing the valid mean with an `n/10` indicator (or minimum `n ≥ 7`) avoids throwing away valid data while staying transparent.

---

## 5. Frequency Ranges, High-Pass Filter, and `sweep_spread`

### 5.1 Chart vs. Floor Map Range Definitions

| Preset | Frequency Chart (`comparison.js`) | Floor Map (`FloorBands.cs` / `index.html`) | Alignment |
| --- | --- | --- | --- |
| Full | `50.2 – 19,999.9 Hz` (all 180 bins) | `150 – 19,999.9 Hz` (54,204 samples) | **MISMATCH** (chart includes 50–150 Hz!) |
| Bass | `< 250 Hz` (`50.2 – 243.6 Hz` bins) | `150 – 250 Hz` (274 samples) | **MISMATCH** (chart includes 50–150 Hz!) |
| Midrange | `250 ≤ fc < 2,000 Hz` (`251.9 – 1,981.1 Hz`) | `250 – 2,000 Hz` (4,779 samples) | Close (bin-center edge rounding) |
| Treble | `≥ 2,000 Hz` (`2,048.2 – 19,670.0 Hz`) | `2,000 – 8,000 Hz` (16,385 samples) | **MISMATCH** (chart includes 8–20 kHz!) |
| Speech | `250 ≤ fc ≤ 8,000 Hz` (`251.9 – 7,749.4 Hz`) | `250 – 8,000 Hz` (21,163 samples) | Close (note bin 152 is `8,011.6 Hz`, excluded!) |

Two specific recommendations:
1. Align **Treble** (`2–8 kHz` vs `2–20 kHz` — consider naming `8–20 kHz` "Air / High treble" or standardizing Treble to `2–16 kHz` / `2–20 kHz` everywhere), **Bass**, and **Full** across both views.
2. For the **Speech** preset (`250 Hz – 8 kHz`), note that standard speech intelligibility weighting bands (ANSI S3.5 SII, IEC 60268-16 STI) span **125 Hz – 8 kHz** (octave centers `125, 250, 500, 1k, 2k, 4k, 8k Hz`). With the 150 Hz HPF constraint, `250 Hz – 8 kHz` is a very reasonable practical choice — just keep the caveat that it measures relative frequency response, not STI/intelligibility. Also consider adding a **Presence / Clarity** reference band (`1–4 kHz` or `2–4 kHz`), which is critical for consonant articulation in live speech reinforcement.

### 5.2 Unexplained `Old` vs `New` Low-Frequency Roll-Off Below 150 Hz

`FloorBands.cs` excludes samples below `150 Hz` because "microphone channels use a 150 Hz high-pass filter." However, comparing 1/12-octave relative SPL across all 10 locations shows an **asymmetry** between sessions:

| Hz | `Old L` | `Old R` | `New L` | `New R` |
| ---: | ---: | ---: | ---: | ---: |
| 150 | `+1.41 dB` | `-0.60 dB` | `+3.42 dB` | `+5.35 dB` |
| 120 | `+1.84 dB` | `+0.91 dB` | `+2.29 dB` | `+5.88 dB` |
| 100 | `+1.50 dB` | `+1.90 dB` | `+0.01 dB` | `+3.73 dB` |
| 80 | `+3.27 dB` | `+2.72 dB` | `-0.40 dB` | `+1.61 dB` |
| 70 | `+3.18 dB` | `+1.47 dB` | `-3.64 dB` | `+0.26 dB` |
| 60 | `+1.38 dB` | `-1.18 dB` | **`-7.72 dB`** | `-1.90 dB` |

`Old L` remains flat down to ~70 Hz, whereas `New L` drops **~11 dB** between 150 Hz and 60 Hz. Verify whether the 150 Hz HPF was active on *both* sessions' microphone channels or whether this difference reflects speaker/subwoofer LF extension or DSP HPF settings.

### 5.3 `sweep_spread` Sensitivity to Band Edges

Computing within-sweep population standard deviation over `50–20,000 Hz` heavily mixes **HPF/LF roll-off** and **HF roll-off (and `new R` bleed)** with mid-band evenness:

| Speaker | Published (`50–20 kHz`) Old → New | Restricted (`250–8 kHz`) Old → New |
| --- | --- | --- |
| `Left` | `4.02 → 4.93 dB` (`+0.91 dB`) | `2.25 → 2.22 dB` (`-0.03 dB`) |
| `Right` | `4.88 → 2.61 dB` (`-2.27 dB`) | `3.04 → 1.68 dB` (`-1.36 dB`) |

When restricted to `250–8 kHz`, `Old L` and `New L` are virtually identical (`2.25` vs `2.22 dB`), whereas full-band makes `New L` look nearly `1 dB` *worse* solely because of the LF/HF edges! Also, `sweep_spread` should be paired with a **spatial (seat-to-seat) variation** metric (SD and min–max span across the 9 seating positions by band), which directly answers the project's primary question.

---

## 6. `L+R` Complex-Sum Prediction Validation

- `CombinedDerived.cs`'s complex pressure magnitude formula (using the half-angle cosine form) is numerically sound and avoids catastrophic cancellation.
- **Unresolved localized discrepancies:** On location 1, REW `A + B` vs our complex sum agrees within `0.5 dB` for `99.83%` (`old`) and `99.92%` (`new`) of non-null bins, with max non-null errors of `1.821 dB` (`old`, `1075.9 Hz`, `ratio = 0.325`) and `1.806 dB` (`new`, `394.4 Hz`, `ratio = 0.104`). Note that `new`'s worst error sits right on the `ratio = 0.1` near-null boundary, whereas `old`'s `1075.9 Hz` (`ratio = 0.325`) and `464.0 Hz` (`ratio = 0.340`) are real phase/window mismatches likely attributable to REW's IR window settings during `Trace Arithmetic`.
- **Single-pair validation generalized to 20 pairs:** Only pair 1 in each session has a direct REW `A+B` check; pairs 2–10 only have grid/hash checks. More importantly, **because `new R` shows strong electrical bleed evidence, `new L+R` predictions combine an acoustic signal with an acoustic+electrical signal** and should be flagged as provisional until verified in REW.
- **Exact-zero nulling rule in `CombinedDerived.cs`:** A single exact-zero sample (`≤ 1e-12 * (a+b)`) nulls an entire bin, whereas near-zero samples (`-60 dB`) stay in the arithmetic dB average and distort it. Switching to power averaging naturally handles exact zeros (`0` power) without discarding the entire bin!
- **Note on `0 / 3600` null bins in `webapp/combined-data.json`:** None of the 20 pairs hit the `1e-12` exact-cancellation threshold, though `4,301` (`old`) and `2,896` (`new`) raw samples are near-null (`ratio < 0.1`).

---

## 7. Floor-Plan Spatial Statistics, Scaling, and Interpolation

1. **Seating-only vs. full-10 mismatch:** Point 10 (`1278, 915`, `Soundboard alcove`) lies **outside** all four dashed seating polygons. It is excluded from floor-map scales and IDW surfaces, yet included at full `10%` weight in chart curves, `session_reference_db`, and `sweep_spread`. Decide intentionally whether to exclude Point 10 from session-level seating summaries or keep a separate "Seating (1–9) vs All (1–10)" option.
2. **Rainbow exaggeration of tiny spreads:** Because every selection stretches blue→yellow→red across its own `[min, max]`, visually dramatic full-spectrum heatmaps appear for sub-1 dB variations:
   - `mid LR old`: **`0.50 dB` span** (`5.35–5.85 dB`)
   - `full LR old`: **`0.66 dB` span** (`4.00–4.66 dB`)
   - `speech LR old`: **`0.68 dB` span** (`4.63–5.31 dB`)
   - `mid R difference`: **`0.49 dB` span** (`+1.82` to `+2.32 dB`)  
   Consider imposing a **minimum scale half-width** (e.g., `±3 dB` for SPL / relative response, `±3 dB` for C50, `±0.25 s` for T20, or selectable "Fixed vs Auto scale") so uniform coverage *looks* uniform!
3. **Sparse IDW (`p = 2`) with asymmetric sampling:** There are only **2** measured points in the Left section (`1, 2`), **1** in the Right section (`9`), **3** in Left Center (`3, 4, 5`), and **3** in Right Center (`6, 7, 8`). IDW `p = 2` creates circular bullseyes around sparse points (especially point 9) and heavily extrapolates into the upper/lower corners of the Left and Right seating polygons.
4. **Same dropdown, silent bandwidth switch:** Selecting `500`, `1000`, `2000`, `4000`, or `8000` shows **1/6-octave power average** for `Relative response`, but **1/3-octave REW band** for `C50` and `T20`.
5. **Room symmetry toggle:** Mirrors the **opposite** speaker's values across `axis_x = 755` (exact midpoint of speakers `408` and `1102`). When `new R` has electrical bleed, toggling symmetry on `new L` reflects the contaminated `new R` data onto the left half of the room!
6. **Stale/unused single-bin data in `webapp/floor-data.json`:** `floor-data.json` retains single-FFT-bin (`0.366 Hz`) SPL values that diverge from the displayed `1/6-octave` `floor-bands.json` values by up to **30.8 dB** (`mean |diff| = 3.36–4.43 dB`). Currently unused because `floor.js` reads `bands.records[].smoothed`, but keeping them invites silent fallback bugs.

---

## 8. Data Pipeline & Documentation Verification Matrix

### Verified Accurate
- `comparison-data.json` vs `measurements.json` + `ComparisonBins.cs`: **0.000 dB** max difference across all 4 × 180 bins.
- `combined-data.json`: 20 pairs, `50.170898–19999.87793 Hz`, schema matches `combined-stage-2.json`.
- `floor-bands.json` sample counts: `bass=274`, `mid=4,779`, `treble=16,385`, `speech=21,163`, `full=54,204` — all mathematically consistent with `FloorBands.cs` boundaries.
- `R Far Field Dec 26` is properly excluded from `measurements.json`, `comparison-data.json`, `combined-data.json`, `floor-data.json`, and `floor-bands.json`.
- `T60M` (`0.000` throughout) is properly nulled out and omitted from UI.

### Documentation & Code Inconsistencies Found
1. `docs/COMPARISON_WEBSITE.md` line 183 says `"The current mapping remains unconfirmed."`, contradicting line 139 (`"The project operator confirmed that the same numbered locations match across sessions"`).
2. `docs/COMPARISON_WEBSITE.md` line 69 says `"The vertical scale stays fixed across range selections for a given view type."`, contradicting line 97 and live `chartScale()` dynamic auto-scaling.
3. `docs/COMPARISON_WEBSITE.md` line 149 says `"Differences are New minus Old at the confirmed location, with symmetric color bounds."`, contradicting live `floor.js` calling `floorMedianScale()`.
4. `docs/COMBINED_STAGE_2_DERIVED.md` lines 16–18 still state `"All current pairs have unconfirmed physical timing and public_prediction_allowed is false"` below an update banner.
5. `webapp/floor.js` lines 163–168 label `L+R` band averages as `"measured locations"` instead of `"calculated predictions"`.
6. `webapp/comparison.js` line 66 contains a stray mojibake cleanup regex: `.replace(/\s*Â?·\s*/g, ' · ')`.
7. `webapp/comparison.js` line 258 triggers `"ResizeObserver loop completed with undelivered notifications."` in the browser console because `draw()` mutates the observed element synchronously inside the observer callback.
8. `webapp/combined.js` labels series `Old · predicted` / `New · predicted`, dropping the `Jan 2026` / `Dec 2026` dates shown on single-speaker views.
9. `webapp/comparison.js` line 198 draws a dashed `0` reference line only for `c50_db`, not for `spl` or `t20_s` Difference views.

---

## 9. Prioritized Technical Remediation Plan (For Later Approval)

1. **P0 — Inspect `.mdat` impulse responses in REW** for `new R` (all 10 + Far Field) and `old R` (`1 R, 2 R, 3 R`) to confirm whether direct electrical bleed from `LINE_OUT R` / Qu routing occurred. Also verify microphone channel HPF settings across both sessions.
2. **P0 — Add physical decay screening** in `Build-ComparisonData.ps1` and `Build-FloorData.ps1` (reject `t20_s < 0.1 s` or check `T20` against `Topt`/`TS` + flag `|r| ≥ 0.95` impulse-ringing outliers). Consider displaying `n/10` counts instead of dropping entire bands with 1 missing seat.
3. **P0 — Fix `New − old` floor-plan color scale** to anchor yellow on true `0` (symmetric diverging bounds using existing `floorBounds(values, true)`), not the median of differences.
4. **P1 — Unify frequency smoothing & averaging** to log-frequency-weighted power averaging across chart, L+R (`predicted_sum_mean_relative_power`), and normalization (`500–2000 Hz`). Offer `1/6`-octave or `1/3`-octave smoothing on the frequency chart (instead of `1/21`-octave).
5. **P1 — Add a minimum color-scale span** (or optional Fixed Scale mode) on floor maps so `< 1 dB` variations don't look like dramatic coverage holes.
6. **P1 — Revisit Point 10 inclusion & HPF boundary alignment** (`Bass`, `Full`, `Treble`, `sweep_spread`) across chart and floor map.
7. **P2 — Add spatial consistency summary metrics** (seat-to-seat SD and min–max range across seating locations 1–9 per band/metric) to directly answer the project's central question.
8. **P2 — Clean up stale `floor-data.json` single-bin SPL fields**, fix doc contradictions, fix `floor.js` L+R band wording, add zero lines on all Difference views, and fix the `ResizeObserver` loop.
