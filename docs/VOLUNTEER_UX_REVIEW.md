# Volunteer Sound Tech UX & Comprehension Review

## Review disposition and reprioritized backlog

**Disposition review date:** 2026-12-29
**Status definitions:** **Addressed** = implemented and verified; **Partial** = some of the problem is fixed but a volunteer-facing issue remains; **Open** = not yet implemented.

| Finding or recommendation | Status | Disposition |
|---|---|---|
| Floor Difference maps use median instead of zero | **Addressed** | SPL differences are now fixed ±3 dB around yellow zero; old/new and median-relative sessions remain separate. |
| Tiny response spreads look like dramatic coverage holes | **Addressed** | Relative-response maps use a fixed ±3 dB window, with clipped values clearly identified. |
| C50 0 dB / chart anchoring | **Addressed** | C50 charts show the equal-energy reference line and guide text. |
| Speech range preset | **Addressed** | Speech (250 Hz–8 kHz) exists in chart and floor controls. Endpoint-label polish remains open. |
| Date labels on combined response legends | **Partial** | Single-speaker legends distinguish sessions; combined-prediction legend/date consistency still needs final verification. |
| Default chart opens on L+R predicted | **Open** | Keep as P1 review: the default may switch to measured Left or use a two-panel L/R view once right-channel data integrity is confirmed. Do not publish misleading combined conclusions first. |
| `0 dB` line on SPL and T20 Difference charts | **Open** | C50 is complete; add bold dashed zero to every Difference chart and simplify single-line copy. |
| C50/T20 plain-language direction and disabled options | **Partial** | Floor guide text has basic direction hints; chart copy and disabled prediction/range explanations are still not fully volunteer-clear. |
| T20 0.0 s point and gaps | **Addressed for Dec 29 and Jan 3 / Open for Dec 26** | December 29 and January 3 have no T20 values below 0.2 s. December 26 retains ring-artifact screening needs, and gaps or missing fits should still be explained. |
| Frequency dropdown needs Hz units | **Open** | Add `Hz` and friendly 1,000-style labels; round effective range to 20,000 Hz. |
| 141–180-row raw table | **Open** | Add a concise 1/3-octave or 1/6-octave table/view and leave raw bin rows expandable for technical users. |
| Within-sweep spread explanation | **Partial** | Data is shown, but the table still lacks an explicit plain-language definition, averaging scope, and "lower is flatter" explanation. |
| Seat-to-seat evenness summary | **Open** | P1: add a simple seating min/max or standard-deviation summary for 1–9 locations. |
| Point 10 / Tech alcove label | **Partial** | Point 10 remains visible and is excluded from seating scales; add an explicit inline or legend label. |
| Mirrored-diamond clarity | **Open** | Improve dashed borders/halo and clarify that `(speaker)` means the opposite speaker. |
| `<select>` chevron wrapping | **Open** | Fix native select layout with inline chevrons and a stable control height on desktop and mobile. |
| `ResizeObserver` console error | **Open** | Fix as part of chart sizing cleanup. |
| Floor map shape legend | **Open** | Add inline `Measured / calculated / mirrored` symbols next to the map. |
| Semantic C50/T20 color palette | **Open** | P2: if added, keep separate metric direction cues and preserve colorblind-safe semantics. |
| Range-preset endpoints on chart axis | **Partial** | Speech is implemented, but exact 250 Hz and 8 kHz endpoint labels remain not clearly guaranteed on the chart. |

### Reprioritized work

1. **P0 - Label historical limits plainly:** January 3 cannot be remeasured, and December 26 right/T20 artifacts remain historical. Do not use those data as strong evidence of current system performance or as clean defaults.
2. **P1 - Make remaining conclusions unambiguous:** evenness summary, chart zero lines, plain C50/T20 hints, combined-prediction labels, Point 10/shape labels, and invalid-data explanations.
3. **P1 - Fix controls and layout:** dropdown chevrons, Hz units, friendly range numbers, exact Speech endpoints, and the chart ResizeObserver issue.
4. **P2 - Reduce raw complexity:** one clear smoothed-frequency table, clearer spread copy, stronger map semantics, and optional color-direction refinements.

**Review date:** 2026-12-29  
**Reviewed commit:** `ea71cf3` (`main`)  
**Perspective:** Volunteer church sound tech team member — comfortable running a Sunday mixer and basic EQ, **not** an acoustic engineer.  
**Method:** Live local browser inspection at desktop (`1280×900`) and mobile (`390×844`) viewports, plus review of visible copy, charts, legends, tables, and floor-plan interactions.  
**Code changes made:** None (review findings only).

---

## First Impressions

The site looks clean, calm, and welcoming — no pop-ups, ads, clutter, or wall-of-jargon on load. The color palette (deep teal, warm amber/brown, soft off-white) is pleasant and easy on the eyes, and the floor plan outline of the sanctuary (Sacristy, Altar, Piano, Prayground, Organ, Tech, Font) is immediately recognizable.

However, once I actually try to answer **"Did the new speakers sound better and cover the room more evenly?"**, several visual and wording choices actively trip me up or give me the **wrong impression**.

---

## What Works Well

- **Clean layout and fast switching:** Controls respond immediately with no lag or page reloads, and mobile (`390×844`) has no horizontal page overflow.
- **Clarity C50 chart (`Compare` and `Difference`):** The 1/3-octave dots connected by lines are dramatically easier to read than the jagged frequency-response chart, and the **dashed `0 dB` reference line** helps anchor the eye immediately.
- **Floor-plan orientation:** `"Front of sanctuary is at the top"` plus familiar room landmarks makes it easy to picture where I'd actually be sitting.
- **Interactive hover/tap + keyboard navigation:** Hovering for exact values on both the chart and the map feels responsive and helpful.
- **Collapsible tables & progressive disclosure:** Hiding raw value tables behind `<details>` keeps the landing page calm.

---

## Confusion Points & Comprehension Issues

### 1. The Top Chart Opens on Jagged `L+R predicted` Instead of Simple Left/Right

- **What I see:** On load, `Speaker = L+R predicted`, `View = Compare`, `Measurement = Frequency response`, `Frequency range = Full Spectrum`.
- **Why it confuses me:**
  1. I get a spiky, hairy curve (~141–180 narrow bins, especially wild between 63–500 Hz) that looks way busier than the 31-band EQ graph I'm used to on our Qu mixer.
  2. Opening on a *predicted* mono combination makes me wonder why I'm not looking at the actual measured Left and Right speakers first — and the legend drops the dates (`Old · predicted` / `New · predicted` instead of `Old · Jan 2026` / `New · Dec 2026`).
  3. There is **no plain-language takeaway** telling me "what does this chart show at a glance?"

### 2. The Floor-Plan Default Heatmap Makes a Tiny `0.7 dB` Difference Look Huge

- **What I see:** On load (`Old`, `L+R predicted`, `Relative response`, `Full range`, `Estimated heatmap`), the legend says:  
  > *"Seating color scale: dB relative to the yellow median."*  
  with labels **`-0.5 dB` · `0.0 dB` · `+0.2 dB`**
- **Why it confuses me:** My eye immediately sees **deep dark blue** on the left side (Point 2) and **bright angry red** in the center-back (Point 8). As a sound tech, my gut reaction is *"Whoa, the left side is dead and the center-back is way too hot!"* Then I squint at the legend and realize the *entire room* is only **0.7 dB** apart — smaller than a single tiny nudge on a mixer fader!
- **Same problem across selections:** Switching frequencies or speakers completely rescales blue→red without warning, so colors never mean the same thing twice.

### 3. `New − old` Difference Map Colors Are Deeply Misleading

- **What I saw on `New − old`, `Left`, `Clarity C50`, `1000` Hz:**
  - Every single seat in the table **improved** (`1: 0.4 dB`, `2: 5.6 dB`, `3: 5.6 dB`, `4: 3.4 dB`, `5: 2.5 dB`, `6: 4.2 dB`, `7: 2.1 dB`, `8: 1.9 dB`, `9: 0.2 dB`, `10: 3.8 dB`).
  - Yet the legend reads **`-2.3 dB` · `0.0 dB` · `+3.1 dB`** (centered on the median, *not* zero!), and Points 1 and 9 are painted **dark blue** — making two seats that actually *got clearer* look like **`-2 dB` regressions**!
- **What I expect:** On any `New − old` map, **`0.0` (yellow/neutral) MUST mean "no change."** If every seat improved, the whole map should be on the "improved" side of the color bar!

### 4. Auto-Zooming Scales and Missing `0 dB` Reference Lines

- **Speech preset (`250 Hz–8 kHz`):** Zooms the Y-axis tightly to `-6` to `+4 dB` (in 2 dB steps), making small 2–3 dB wiggles look dramatic compared to `Full Spectrum` (`-20` to `+10 dB`). Even worse, the X-axis ticks show `315, 500, 800, 1.25k, 2k, 3.15k, 5k` — **neither `250` nor `8k` is labeled on the axis**, even though the preset is literally named `"Speech (250 Hz–8 kHz)"`!
- **`Difference` view on Frequency response:** Unlike `C50`, the `0` line is just a faint thin grey gridline indistinguishable from `-15, -10, -5, 5`. Also the helper text still says *"The lines show relative tonal balance..."* (plural) even though there is only one blue `New − old` line.
- **No "good/better" direction hint for `C50` or `T20`:**
  - `C50` says *"C50 compares sound in the first 50 milliseconds with later sound. At 0 dB their energy is equal."* — it doesn't just say plainly **"Higher C50 generally means clearer speech."**
  - `T20` says *"Higher values indicate a longer fade."* — helpful, and adding **"Shorter fade usually reduces muddiness/ringing for speech"** makes it instantly actionable for volunteers.
  - On the **floor map**, blue = lower and red = higher for *every* metric — meaning red looks "good" on SPL/C50? Or "bad" (too loud / too muddy) on SPL/T20? There's no quick cue.

### 5. Weird Data Gaps & `0.0 s` Point Without Explanation

- **`Decay · T20` chart (`Right`, `Compare`):** Old has gaps at `63, 80, 125, 160, 3150 Hz`, leaving a weird floating orange dot at `100 Hz` (`1.55 s`). New stops at `8k` while Old continues to `10k`. A volunteer has no clue *why* pieces are missing (low fit quality? broken measurement?).
- **`Decay · T20` floor map (`New`, `Right`, `1000` Hz):** Point 2 displays **`0.0 s`**, turning the legend into `0.0 s · 1.1 s · 1.2 s` and making every other normal seat (`1.0–1.2 s`) look blazing red! (The engineering review confirms this is a measurement/filter-ringing artifact, not a real decay time.)
- **`L+R predicted` disabled under `C50` and `T20`:** Grayed out with no tooltip or one-line note explaining why. Same for the 5 range presets disabled under `C50` and `T20` on the floor map.

### 6. Unclear Labels & Minor Technical Jargon

- **Floor-map `"Frequency or range"` dropdown:** Individual frequencies just say `500`, `1000`, `2000`, `4000`, `8000` with **no `"Hz"` unit**, right above `Bass (150–250 Hz)`, `Midrange (250–2,000 Hz)`, etc.
- **Unrounded effective range note:** Under `Relative response`, the footer prints `"Effective range: 150–19999.88 Hz."` — `"150–20,000 Hz"` is much friendlier.
- **Table size:** Expanding `"View chart values as a table"` under `Frequency response` dumps **141–180 rows** of rounded-Hz numbers. Most volunteers just want ~10–23 octave or 1/3-octave rows (`125, 250, 500, 1k, 2k, 4k, 8k`).
- **`"How much does each sweep vary across frequency?"` table:**
  - Shows `Left: Old 4.0 (2.7–6.3), New 4.9 (4.0–6.7), New − old mean 0.9` and `Right: Old 4.9 (3.9–5.9), New 2.6 (2.3–3.3), New − old mean -2.3`.
  - Never explains: **(a)** what "spread" means in plain English (e.g., standard deviation), **(b)** what `"mean (range)"` is averaging across (the 10 mic locations), or **(c)** whether **lower is flatter/better**!
  - Even more confusing: there is **no table or readout showing seat-to-seat consistency** ("how much quieter/louder are the worst seats vs the best seats?"), which is the #1 thing the church sound team cares about!
- **Point 10 (`Tech` alcove):** Appears as an identical numbered circle/square right next to the seating area, even though it isn't part of the seating heatmap or color scale. The helper text never mentions Point 10 or `Tech` by name.
- **`Use room symmetry` diamonds:** Thin dashed borders filled with the same color as the heatmap behind them make several diamonds hard to spot, and they crowd circles `3` and `6`. In the values table, `"Mirrored from 1 (L)"` when `Speaker = Right` is ambiguous — does `(L)` mean the Left *speaker* or the Left *side of the room*? (It's the opposite speaker!)

### 7. Visual / Layout Polish Bugs

- **Dropdown chevron wrapping (desktop & mobile):** In **every** `<select>` box (`Measurement`, `Frequency range`, `Session`, `Speaker`, `Frequency or range`, `Map display`), the `▼` arrow wraps onto a **second line below the selected label**, doubling the height of every control box even at `1280×900`! (Caused by `select { display: block; ... }` styling interacting with Chromium's native select rendering.)
- **Console error:** `"ResizeObserver loop completed with undelivered notifications."` fires on load/resize.
- **Mobile (`390×844`):** Very tidy overall with no horizontal scroll, though expanding tables creates a very tall scroll (`~3,935 px`) and intermediate X-axis labels drop on narrow charts (`63, 200, 630, 2k, 6.3k`).
- **Missing visual legend for shapes on the floor map:** You only learn that circles = measured and squares = calculated/predicted/difference if you click through to the external GitHub guide or hover a point.

---

## High-Value Recommendations

### Quick Wins (Easy Copy & CSS Fixes)
1. **Fix `<select>` dropdown wrapping** so the `▼` chevron stays inline on the right.
2. **Add `"Hz"` units** to `500 Hz, 1,000 Hz, 2,000 Hz, 4,000 Hz, 8,000 Hz` in `#floor-frequency` and round `19999.88 Hz` → `20,000 Hz` in the display note.
3. **Add bold dashed `0` reference lines** on *all* `Difference` charts (not just `C50`), and fix `"The lines..."` singular/plural text in `Difference` view.
4. **Always include dates** on `L+R predicted` legend labels (`Old · Jan 2026 (predicted)`).
5. **Show a tiny inline shape key** beside the floor map: `● Measured · ■ Predicted / Difference · ◇ Mirrored estimate`.
6. **Visually distinguish Point 10 (`Tech` alcove)** (e.g., muted dashed border or footnote: *"Point 10 is in the Tech alcove and not included in seating-area colors"*).
7. **Add plain-language "better/worse" hints:**
   - `C50`: *"Higher C50 generally means more early sound and clearer speech."*
   - `T20`: *"Lower T20 means sound fades faster (less room ring)."*
   - Explain briefly when `L+R predicted` or range presets are disabled (e.g., *"Available for Relative response only"*).
   - Explain chart gaps cleanly (e.g., *"Gaps mean one or more locations didn't have a reliable fit in that band."*).
   - Clarify `"Mirrored from 1 (Left speaker)"` instead of `"1 (L)"`.
8. **Clarify the `"Within-sweep spread"` table** with a one-sentence subtitle (*"Average across 10 locations; lower means a flatter curve across frequencies, though broad bass/treble roll-off also raises it"*).

### Structural Improvements (Bigger Comprehension Wins)
1. **Fix `New − old` Difference map scaling** so yellow = true `0` (no change), never the median.
2. **Add a minimum scale range / "Fixed scale" option** on floor maps (e.g., `±3 dB` minimum) so a `0.7 dB` spread looks pleasantly even/green-yellow instead of an alarming blue-to-red rainbow!
3. **Default to measured single-speaker (`Left` or clear 2-panel `L`/`R`) + `1/6`- or `1/3`-octave smoothed curve** instead of spiky `L+R predicted`, especially while the `R` channel crosstalk issue is being investigated.
4. **Add a "Seat-to-Seat Evenness" summary card/section** (e.g., *"Across the 9 seating locations, level varied by X dB on the old system vs Y dB on the new system"*), plus a plain-language **"Key Takeaways"** box at the top once the `R`-channel data is verified.
5. **Keep frequency-range presets aligned** between the chart and floor map, and always label the endpoints (e.g., `250` and `8k`) on the Speech chart X-axis.
6. **Add a "Show smoothing" or friendly 1/3-octave summary table** instead of dumping 141–180 narrow-bin rows.
7. **Consider a perceptual/semantic color palette option** for `C50` and `T20` (and ensure colorblind-friendliness — the current blue–yellow–red ramp is better than rainbow jet, though red/yellow/blue carries strong "cold/hot" assumptions that reverse meaning between SPL, C50, and T20).
8. **Make mirrored diamonds clearly distinct** (e.g., slightly thicker dashed white+dark halo outline, or reduce opacity of heatmap cells behind them).

---

## Suggested Plain-Language Copy Rewrites

| Current Text | Suggested Rewrite |
| --- | --- |
| *"The lines show relative tonal balance across frequencies. Playback levels may differ between sessions."* (even on single-line Difference) | *(Compare)* *"Shows tonal balance (bass vs. midrange vs. treble). Overall volume is aligned so you can compare shape, not loudness."* <br> *(Difference)* *"Shows New minus Old tonal balance. Above 0 means higher in the new system; below 0 means lower."* |
| *"C50 compares sound in the first 50 milliseconds with later sound. At 0 dB their energy is equal."* | *"C50 compares early sound (helpful for speech) with later room echo. At 0 dB they are equal; higher values generally mean clearer speech (though room noise and listener hearing also matter)."* |
| *"T20 estimates how long sound takes to fade. Higher values indicate a longer fade."* | *"T20 estimates how long sound lingers in the room (seconds). Lower values fade faster and usually sound less muddy for speech."* |
| *"Spread describes variation across frequencies within each sweep."* | *"Shows how bumpy each measurement is from bass to treble (averaged across 10 locations; min–max in parentheses). Lower means flatter, though bass/treble roll-off also increases this number."* |
| *"Seating color scale: dB relative to the yellow median."* (on Difference maps) | *"Color scale: New minus Old (yellow = 0.0 no change, blue = lower, red = higher)."* |
| *"Compare the band-average relative level across measured locations."* (shown even for `L+R predicted`) | *(For L/R)* *"Relative level averaged across this frequency range at each measured seat."* <br> *(For L+R)* *"Predicted relative level averaged across this frequency range (modeled L+R mono sum)."* |
