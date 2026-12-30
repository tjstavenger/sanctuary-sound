# Engineering and Volunteer Review Remediation Plan

This plan turns the open findings in
[ENGINEER_ANALYSIS_REVIEW.md](./ENGINEER_ANALYSIS_REVIEW.md) and
[VOLUNTEER_UX_REVIEW.md](./VOLUNTEER_UX_REVIEW.md) into small, reviewable
implementation stages. Each stage is intended for a separate chat session,
feature branch, and pull request. Do not begin a later stage until its
prerequisites have merged to `main` and the user approves continuing.

## How to use this plan

In a new chat, use the matching prompt below, for example:

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 1.

For every stage:

- Start from the latest merged `main`; create the branch named for that stage.
- Read `AGENTS.md`, `README.md`, `PROGRESS.md`, this plan, and the linked
  methodology or review documents relevant to the stage.
- Implement only that stage. Keep its tests and `PROGRESS.md` update in the
  same branch and PR, targeting `main`.
- Run the smallest relevant checks and report exact results and limitations.
- Do not merge the PR, start a later stage, or publish the site without user
  approval.

The findings and this plan were merged in PR #35. Stage 1 can proceed from
the latest merged `main`; each later stage still starts from the latest merged
`main` after its prerequisites and user approval.

## Stage overview and dependencies

| Stage | Branch | Goal | Depends on |
|---|---|---|---|
| 1 | `data/remove-dec-26-session` | Remove the December 26 session and its data from the repository's current contents and all analysis inputs/outputs. | Review-plan PR merged |
| 2 | `ux/label-historical-limits` | Make the January 3 historical limitations and measured-versus-predicted L+R distinction clear; choose a measured default. | Stage 1 |
| 3 | `analysis/align-frequency-methods` | Align chart and floor frequency calculations, normalization, ranges, and documentation. | Stage 1 |
| 4 | `ux/clarify-comparison-charts` | Improve Difference-chart references and plain-language metric, range, and missing-data explanations. | Stages 2 and 3 |
| 5 | `feature/seating-evenness-summary` | Add a valid, understandable seat-to-seat evenness summary for locations 1–9. | Stages 1 and 3 |
| 6 | `ux/clarify-floor-map-semantics` | Explain measured/calculated/mirrored markers and the Tech alcove point. | Stage 1 |
| 7 | `fix/explorer-layout-and-sizing` | Fix select chevrons and the chart `ResizeObserver` notification. | None beyond review-plan PR |
| 8 | `feature/readable-frequency-detail` | Add a compact frequency summary while preserving raw detail; clarify within-sweep spread. | Stage 3 |
| 9 | `ux/review-metric-colors` | Optional review of metric color semantics; implement only if the user approves after inspecting a proposal. | Stage 6 |

Stages 2 and 3 are independent after Stage 1. Stages 4 and 5 depend on
frequency/data decisions, while the map and layout improvements can be
implemented independently. The repository workflow still requires user review
and merge between every stage.

## Stage 1 — Remove December 26 data

**Goal:** Stop retaining or using the December 26 measurement session. This
replaces the review's proposed screening of its T20 outliers: do not build a
filter or analysis path for this session.

**Scope:**

- Remove the December 26 raw MDAT and all of its SPL/RT60 text exports from the
  current repository tree.
- Remove its measurements and derived values from processed, comparison,
  floor-plan, combined, validation, and other generated datasets. Update
  builders and tests so a rebuild cannot reintroduce the session.
- Remove quantitative December 26 results from project and review documents.
  A short non-quantitative note that the session was intentionally discarded
  may remain where needed to explain the data inventory.
- Update source inventories, README guidance, and data-format/methodology
  documents to describe the retained dataset accurately.
- Do not rewrite Git history. A regular removal PR removes files from the
  current tree but does not erase prior commits.

**Acceptance criteria:**

- No December 26 measurement, export, or derived record is present in the
  current working tree or in rebuilt app datasets.
- All supported data builders and relevant tests pass from the retained
  sources; tests guard against accidental reintroduction.
- Documentation no longer presents December 26 values as evidence or usable
  analysis data.
- Other sessions, especially the valid December 29 measurements, are
  unchanged.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 1 — Remove December 26
> data. Read `AGENTS.md`, `README.md`, `PROGRESS.md`, this plan, and the data
> pipeline documentation. Start from the latest merged `main` on branch
> `data/remove-dec-26-session`. Remove the December 26 raw MDAT, all its text
> exports, and every corresponding record from source inventories, generated
> data, validation inputs, and app datasets. Update builders, tests, and
> documentation so the session cannot return on rebuild. Remove its
> quantitative findings from docs, retaining at most a brief non-quantitative
> exclusion note. Do not rewrite Git history or alter other sessions. Run the
> relevant data builds and tests, update `PROGRESS.md`, open a PR to `main`,
> and stop for review.

## Stage 2 — Label historical limitations and measured versus predicted L+R

**Goal:** Avoid presenting historical Old or calculated combined results as
equivalent to current direct measurements.

**Scope:**

- State the January 3 Old-session limitations where visitors encounter Old
  Right, C50, or Old/New conclusions. Do not imply that January 3 can be
  remeasured or corrected.
- Use a measured single-speaker Left view as the default. Keep L+R selectable
  only with an explicit predicted label and plain-language explanation.
- Preserve the distinction between December 29 directly measured L+R and the
  historical Old L+R prediction; include dates consistently in legends.
- Reconcile stale combined-stage wording and any remaining source/output
  labels that imply an L+R prediction is a direct measurement.
- Do not expand the approved prediction ranges or claim absolute loudness,
  speech intelligibility, or measured both-speaker performance.

**Acceptance criteria:**

- Defaults, legends, helper text, and documentation consistently distinguish
  measured Left/Right, directly measured December 29 L+R, and predicted Old
  L+R.
- Historical caveats are visible without overwhelming the default experience.
- Tests cover the default selection and the visible labels.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 2 — Historical limits and
> L+R labels. Read the project instructions, current progress, this plan, and
> the combined-speaker and comparison methodology docs. Start from latest
> merged `main` on `ux/label-historical-limits`; confirm Stage 1 is merged.
> Add concise January 3 historical limitations at relevant Old Right/C50 and
> comparison views. Default to measured Left; keep L+R explicitly labeled as
> predicted, distinguish the December 29 measured L+R from the historical Old
> prediction, and make dates consistent. Do not expand prediction eligibility
> or make unsupported acoustic claims. Add focused tests, update
> `PROGRESS.md`, open a PR to `main`, and stop for review.

## Stage 3 — Align frequency-analysis methods

**Goal:** Make chart and floor-map calculations use a coherent, documented
policy before adding another smoothing or summary mode.

**Scope:**

- Trace the current chart and floor-map calculations, including session
  normalization, frequency binning/averaging, and the microphone high-pass
  boundary.
- Choose and document compatible frequency ranges and averaging behavior.
  Validate the calculation against the available REW exports or trustworthy
  derived references; do not claim REW smoothing equivalence without evidence.
- Keep within-sweep frequency variation distinct from location-to-location
  spatial variation.
- Reconcile methodology claims that disagree with current behavior.
- Remove or quarantine stale single-bin floor SPL fields only after confirming
  their consumers and preventing them from drifting from displayed values.

**Acceptance criteria:**

- Method, units, normalization, effective frequency coverage, and unavailable
  values are documented consistently for chart and map.
- Focused tests cover band edges, weighted averaging, missing values, and
  normalization behavior affected by the implementation.
- Any output changes are reproducible and traceable to the retained source
  data; Left and Right remain separate.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 3 — Align frequency
> methods. Read the project instructions, current progress, this plan,
> `docs/COMPARISON_WEBSITE.md`, `docs/DATA_FORMAT.md`, and the relevant
> processing code. Start from latest merged `main` on
> `analysis/align-frequency-methods`; confirm Stage 1 is merged. Trace current
> normalization, chart binning, floor averaging, frequency ranges, and
> high-pass handling. Propose and implement one consistent documented policy,
> validating it against trustworthy available data. Do not claim REW smoothing
> equivalence without a check. Keep spatial variability separate from
> within-sweep spread. Reconcile related docs and carefully handle any stale
> single-bin fields after checking consumers. Add focused tests, update
> `PROGRESS.md`, open a PR to `main`, and stop for review.

## Stage 4 — Clarify comparison charts and controls

**Goal:** Make differences and metric availability understandable without
requiring audio-engineering knowledge.

**Scope:**

- Add a clear, visually distinct zero reference to SPL and T20 Difference
  charts, matching the existing C50 Difference behavior.
- Make Difference-view copy singular and state plainly that values are
  New minus Old, above zero is higher in New, and below zero is lower.
- Explain C50 and T20 direction cautiously; do not equate either metric alone
  with speech intelligibility or overall sound quality.
- Explain why predicted L+R and frequency presets are unavailable for metrics
  where they are unsupported. Explain chart gaps as missing/unreliable fits,
  not as zero.
- Add Hz units and friendly number formatting, round effective limits for
  display, and verify Speech preset endpoint labeling.

**Acceptance criteria:**

- Every Difference chart has an understandable zero reference and accurate
  helper text.
- Unavailable choices and gaps have concise explanations.
- Frequency labels include units and the effective range is rounded for
  visitors while calculations retain their full precision.
- Tests cover affected chart configuration and wording/state behavior; verify
  desktop and mobile layout in the local preview.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 4 — Clarify comparison
> charts. Read the project instructions, this plan, current progress, and
> comparison methodology. Start from latest merged `main` on
> `ux/clarify-comparison-charts`; confirm Stages 2 and 3 are merged. Add strong
> zero lines to SPL and T20 Difference charts and clear New-minus-Old
> explanations. Improve cautious C50/T20 direction guidance, explain disabled
> options and missing-fit gaps, add Hz units and friendly range labels, and
> verify Speech endpoints. Do not claim speech intelligibility from these
> metrics. Add focused tests, check the local desktop/mobile preview, update
> `PROGRESS.md`, open a PR to `main`, and stop for review.

## Stage 5 — Add a seating evenness summary

**Goal:** Answer the volunteer team's seat-to-seat consistency question with a
simple, valid summary.

**Scope:**

- Summarize the spread across actual seating locations 1–9 for the selected
  speaker, session, metric, and supported frequency/range.
- Prefer a plain-language min-to-max range and total span over an unexplained
  statistical term. Keep the underlying definition and units available in
  technical detail.
- Exclude Point 10 from seating calculations and label it separately.
- Use only valid measured or otherwise explicitly identified data. Do not
  include interpolated or mirrored estimates in the measured-seat summary.
- Explain that relative response is not absolute loudness and that an evenness
  summary does not establish sound quality or intelligibility.

**Acceptance criteria:**

- Summary values match a hand-checkable calculation for locations 1–9.
- Missing values, Left/Right, Old/New, and unsupported combinations are handled
  explicitly, without zero-filling.
- UI and methodology state the population, units, and limitations.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 5 — Seating evenness
> summary. Read the project instructions, this plan, current progress, and
> the accepted frequency methodology. Start from latest merged `main` on
> `feature/seating-evenness-summary`; confirm Stages 1 and 3 are merged. Add a
> plain-language min-to-max/span summary across measured seating locations
> 1–9 for supported selections. Exclude Point 10, do not mix measured values
> with estimates, do not fill missing values, and explain relative-level and
> metric limitations. Add focused calculations and edge-case tests, update
> `PROGRESS.md`, open a PR to `main`, and stop for review.

## Stage 6 — Clarify floor-map semantics

**Goal:** Make it visually apparent what each floor-plan symbol and location
means.

**Scope:**

- Add an inline key for measured, calculated/difference, and mirrored
  markers using accessible labels and distinguishable shapes.
- Strengthen mirrored marker outlines and explain that the mirrored value
  comes from the opposite speaker, not the opposite side of the room.
- Identify Point 10 as the Tech alcove and state that it is excluded from
  seating-area scales and the Stage 5 seating summary.

**Acceptance criteria:**

- Marker meaning is available without hover and is understandable with
  keyboard and screen-reader access.
- Measured and estimated/calculated values remain visually and textually
  distinct.
- Point 10 is recognizable and never counted among seating locations.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 6 — Floor-map semantics.
> Read the project instructions, this plan, current progress, and floor-map
> methodology. Start from latest merged `main` on
> `ux/clarify-floor-map-semantics`; confirm Stage 1 is merged. Add an
> accessible inline key for measured, calculated/difference, and mirrored
> markers; improve mirrored marker visibility and clarify that mirroring uses
> the opposite speaker. Label Point 10 as the Tech alcove and outside the
> seating scale. Preserve data meanings and keyboard access. Add or update
> focused tests, review the local desktop/mobile map, update `PROGRESS.md`,
> open a PR to `main`, and stop for review.

## Stage 7 — Fix controls and chart sizing

**Goal:** Resolve the native select chevron wrapping and chart sizing console
notification without changing analysis behavior.

**Scope:**

- Keep native select text and chevron on one line with stable control height
  on desktop and mobile.
- Adjust chart resize observation so the observer callback does not
  synchronously mutate the observed element and trigger the loop notification.
- Preserve keyboard operation, responsive chart sizing, and existing
  selections.

**Acceptance criteria:**

- Controls do not wrap or grow unexpectedly at the reviewed desktop and mobile
  sizes.
- Resizing the page and chart does not emit the reported
  `ResizeObserver` loop notification.
- Focused browser or UI checks verify keyboard and responsive behavior.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 7 — Controls and chart
> sizing. Read the project instructions, this plan, current progress, and the
> relevant web UI code. Start from latest merged `main` on
> `fix/explorer-layout-and-sizing`. Fix select chevron wrapping and the
> `ResizeObserver` loop notification while preserving native keyboard
> behavior, selections, and responsive charts. Do not change data or chart
> calculations. Validate desktop and mobile layout and resizing in the local
> preview, update `PROGRESS.md`, open a PR to `main`, and stop for review.

## Stage 8 — Make frequency detail approachable

**Goal:** Offer a concise technical view without removing raw values or
conflating variation across frequency with variation across seats.

**Scope:**

- After Stage 3 defines the frequency method, add a clearly labeled compact
  1/3-octave or 1/6-octave frequency summary. Keep raw-bin values available
  behind progressive disclosure for technical users.
- Explain within-sweep spread in plain language, including what varies, what
  locations are averaged, and why lower spread does not automatically mean
  better sound when broad tonal tilt is present.
- Keep this statistic distinct from the Stage 5 seat-to-seat evenness summary.

**Acceptance criteria:**

- The compact table is derived from the documented method and agrees with
  tested representative calculations.
- Raw values remain available and no missing data is silently filled.
- Explanations distinguish frequency variation within a sweep from spatial
  variation between locations.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 8 — Readable frequency
> detail. Read the project instructions, this plan, current progress, and the
> merged Stage 3 frequency methodology. Start from latest merged `main` on
> `feature/readable-frequency-detail`. Add a concise, clearly labeled
> 1/3-octave or 1/6-octave table using the established method while retaining
> expandable raw bins. Explain within-sweep spread, its location averaging,
> and its limitations; do not conflate it with seat-to-seat variation. Add
> focused tests, review the local desktop/mobile presentation, update
> `PROGRESS.md`, open a PR to `main`, and stop for review.

## Stage 9 — Optional metric color semantics

**Goal:** Consider separate C50/T20 direction cues only if the team wants this
additional visual guidance.

This is optional because metric colors can imply a universal "good" or "bad"
that the measurements do not support. First present a small proposal or
prototype for review. Do not implement the palette until the user approves it.

**Acceptance criteria if approved:**

- Color semantics are metric-specific, explained in text, and do not replace
  numeric values or shape/label distinctions.
- The palette remains distinguishable for common forms of color-vision
  deficiency and does not imply that SPL, C50, or T20 alone establishes
  preference or intelligibility.
- Keyboard, contrast, and map/chart legends are checked.

**New-chat prompt:**

> Implement `docs/REVIEW_REMEDIATION_PLAN.md` Stage 9 — Optional metric color
> semantics. Read the project instructions, this plan, and current progress.
> Start from latest merged `main` on `ux/review-metric-colors`; confirm Stage 6
> is merged. First present a concise proposal for metric-specific C50/T20
> color cues, including color-vision accessibility and limitations. Do not
> change the UI until the user approves the proposal. If approved, implement
> only the approved palette with tests and accessible text labels. Update
> `PROGRESS.md`, open a PR to `main`, and stop for review.
