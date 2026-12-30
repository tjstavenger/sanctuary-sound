# Staged Implementation Plan
## Lord of Life Sanctuary Sound Explorer

The proposed L/R and predicted L+R feature has its own
[staged implementation plan](COMBINED_SPEAKER_PLAN.md). Its stages require
review before implementation.

This plan is deliberately incremental. Every milestone should leave the repository in a known, documented state so work can pause and resume after AI Coding Agent usage limits.

## Session rules

At the beginning of every AI Coding Agent task:
1. Read `AGENTS.md`, `README.md`, `PROGRESS.md`, and the relevant docs.
2. Inspect the current repository before editing.
3. Work only on the requested task.
4. Keep the task small and avoid unrelated refactoring.

At the end:
1. Run the relevant checks.
2. Update `PROGRESS.md`.
3. Summarize changed files, checks, limitations, and the next recommended task.
4. Commit a working checkpoint when the user is ready.

Do not ask AI Coding Agent to implement multiple milestones in one prompt.

## Git branch and pull-request workflow

- Use a separate feature branch and pull request targeting main for each milestone. Never implement a milestone directly on main.
- Start from the latest merged main. Use names such as milestone/0-data-audit.
- Keep tests, documentation, and PROGRESS.md updates on the milestone branch. Include a summary, validation results, and limitations in the PR.
- Wait for user review and merge approval before merging or starting the next milestone. Multiple tasks within a milestone may share its branch and PR.
- Establish the initial project baseline on main before Milestone 0. Ask the user before publishing or merging the baseline.
## Confirmed implementation decisions

- Keep the website in webapp/. Use GitHub Actions at Milestone 7 to assemble the published site, processed data, and intended public downloads.
- Use one shared level offset per session for cross-session comparisons, preserving differences between locations. Determine and document the reference after the audit. Keep raw curves and explain that normalized results cannot establish absolute loudness.
- Map exact REW names to locations using the annotated image and written descriptions. Obtain user confirmation before treating the mapping as final.
- After the data audit and before processing, document the common frequency grid, smoothing, band averaging, and missing-value conventions.
- At Milestone 2, test the site under a repository-style URL subdirectory, including scripts, styles, data, and downloads.
- Include mobile readability, keyboard navigation, and text alternatives for charts in website acceptance checks.
## Milestone 0 — Source inventory and REW data audit

**Goal:** Establish exactly what the two `.mdat` files contain and what can be extracted reliably. No website implementation yet.

Tasks:
- Inventory source files and record sizes, hashes, filenames, and session identity.
- Inspect the actual `.mdat` structure using safe, reproducible methods.
- Determine whether a maintained parser/library exists and whether it supports the file versions.
- Identify measurements by exact REW name.
- Confirm retained numbered measurements and exclude REW averages and
  non-spatial measurements.
- Identify which SPL/frequency-response, impulse-response, Clarity, RT/decay, calibration, and metadata fields are available.
- Determine whether values are directly stored, derived by REW, or would need calculation.
- If parser support is incomplete, investigate REW-supported text exports or other reliable export paths. Do not reverse-engineer blindly.
- Produce `docs/DATA_AUDIT.md` with findings, evidence, gaps, and a recommended extraction strategy.

Deliverable: a data audit report and a small inventory script/report. No app yet.

Acceptance criteria:
- Every intended measurement is accounted for by name.
- Excluded far-field measurement is documented.
- Available and unavailable metrics are clearly distinguished.
- Extraction strategy is proven on at least one measurement and cross-checked against REW.
- No unsupported claim that all MDAT content is decoded.

### AI Coding Agent prompt — Milestone 0

> Read AGENTS.md, README.md, PROGRESS.md, docs/PROJECT_SPEC.md, and docs/ACOUSTIC_METHODOLOGY.md. Work only on Milestone 0 in docs/IMPLEMENTATION_PLAN.md. Audit the retained REW MDAT files in source-data/rew. Do not build the website. Determine what data can be extracted reliably, identify measurements by name, exclude REW averages and non-spatial measurements from the spatial set, and document any limitations. Do not assume a parser works without validating it against REW or a trustworthy export. Create docs/DATA_AUDIT.md and only the minimal scripts needed for the audit. Update PROGRESS.md with results, checks, limitations, and the next step. Keep the task bounded; if the audit cannot be completed safely in one task, stop at a useful checkpoint and document what remains.

## Milestone 1 — Validated data extraction and processing

**Goal:** Create reproducible processed data files from the source measurements.

Tasks:
- Implement the extraction approach selected in the audit.
- Preserve source measurement names and session identity.
- Normalize measurement naming without losing original names.
- Associate measurements with left/right and location IDs only when supported by the user's location notes.
- Store raw extracted curves/metrics and derived values with provenance.
- Create JSON as the primary app dataset.
- Create CSV exports for useful tabular data.
- Document normalization, smoothing, units, and any calculations.
- Validate sample outputs against REW charts/exports.

Deliverables: scripts under `processing/`, validated files under `data/processed/`, updated data format documentation.

Acceptance criteria:
- Re-running the scripts produces consistent outputs.
- Units, frequency axes, and measurement identities are explicit.
- Old/new absolute-level uncertainty is retained in metadata.
- Missing values are not silently filled or fabricated.
- Excluded far-field measurement is absent from spatial datasets.
- JSON/CSV outputs can be traced to source files and measurement names.

### AI Coding Agent prompt — Milestone 1

> Read the project instructions and current progress. Implement only Milestone 1, using the extraction strategy documented in docs/DATA_AUDIT.md. Build a reproducible local processing pipeline for the validated REW data. Keep source MDAT files unchanged. Produce well-documented JSON and useful CSV exports. Preserve provenance, units, original measurement names, session IDs, and missing-data status. Do not build the website or interpolation yet. Validate representative results against REW. Update docs/DATA_FORMAT.md and PROGRESS.md. If any required field cannot be validated, record the limitation rather than inventing it.

## Milestone 2 — First simple comparison website

**Goal:** Deliver a modest but useful local website before spatial heatmaps.

Suggested content:
- Project title and short congregation-friendly introduction.
- Old/New/Difference comparison where valid.
- Left/right selection.
- SPL, Clarity, and RT/decay charts only where validated data exists.
- Plain-language summary and clear caveats.
- Links to methodology and data downloads.

Keep controls minimal. The first page should not look like professional measurement software.

Acceptance criteria:
- Runs locally on Windows 11 using documented commands.
- Charts use consistent axes/scales where comparison requires them.
- Difference calculations are explicitly defined.
- Unsupported or missing metrics are not shown as if available.
- A visitor can understand the page without knowing audio terminology.

### AI Coding Agent prompt — Milestone 2

> Read AGENTS.md, PROGRESS.md, and the project documents. Implement only Milestone 2: a simple, local static comparison website using the validated processed dataset. Include the project introduction, Old/New/Difference views where valid, left/right selection, and available SPL/Clarity/RT-decay charts. Keep the UI uncluttered and congregation-friendly. Do not implement floor-plan heatmaps or interpolation yet. Include concise explanations and clear caveats. Document how to run locally on Windows 11. Test the page and update PROGRESS.md.

## Milestone 3 — Frequency exploration and educational explanations

**Goal:** Add optional frequency-range exploration without cluttering the default experience.

Tasks:
- Add a small set of understandable presets (for example bass, midrange, treble) based on clearly documented boundaries.
- Allow a custom range if it remains simple to use.
- Explain what each range broadly contributes to speech/music.
- Describe what excess or deficiency may sound like.
- Explain that speech sounds span multiple frequency ranges; avoid mapping individual letters to one narrow band.
- Add expandable explanations for SPL, clarity, and reverberation.
- Link to REW documentation and selected authoritative references.

Acceptance criteria:
- Default page remains simple.
- Explanations are understandable to congregation members.
- Technical details are optional.
- Frequency-range boundaries and interpretation are documented.

### AI Coding Agent prompt — Milestone 3

> Implement only Milestone 3. Add simple frequency-range presets and, if appropriate, a custom range. Add plain-language descriptions of the audible role of each range, possible excess/deficiency, and broad speech examples. Add expandable explanations of the validated acoustic metrics and links to authoritative references. Do not imply that letters map one-to-one to frequency bands. Preserve the simple default page. Test and update PROGRESS.md.

## Milestone 4 — Floor plan and measured-point visualization

**Goal:** Put actual measurements in their physical context.

Tasks:
- Use the original blueprint as the room-geometry reference.
- Use the annotated copy and written chair-location descriptions to locate points.
- Do not use the blueprint's outdated chair drawing as current seating truth.
- Create a clean floor-plan presentation with room orientation, measurement markers, speaker positions, and useful landmarks.
- Store point coordinates and labels in a separate data file.
- Show measured results at the actual measurement points.
- Allow metric/frequency/session/speaker selection without excessive controls.

Acceptance criteria:
- Each displayed point maps to a known REW measurement and a user-confirmed physical location.
- No location is invented or assumed to be paired with another.
- The floor plan preserves geometry and orientation.
- Measured points are visually distinguishable and clickable.
- The map clearly identifies which data are measured.

### AI Coding Agent prompt — Milestone 4

> Implement only Milestone 4. Add the sanctuary floor plan and measured-point visualization. Use the original blueprint for geometry and the annotated working copy plus written chair descriptions for marker placement. Do not trust the outdated chair layout in the blueprint. Keep measurement coordinates in a separate editable data file. Map only confirmed physical locations to their corresponding REW measurements. Keep left/right and old/new distinctions clear. Do not interpolate yet. Update PROGRESS.md and document any uncertain marker placements for user review.

## Milestone 5 — Optional interpolation

**Goal:** Add the continuous heatmap view visitors are likely to find useful, while keeping measured-point mode as the honest default/reference.

Tasks:
- Choose an interpolation approach appropriate to point geometry and data density.
- Explain why the method was selected.
- Overlay actual measurement markers on the interpolated surface.
- Clearly label the result as an estimate.
- Use consistent color scales for comparisons.
- Avoid unsupported extrapolation outside the measured area.
- Consider uncertainty/coverage visualization if practical.

Acceptance criteria:
- Measured-point view remains available.
- Interpolated areas are visibly identified as estimated.
- Actual data points remain visible.
- Method and limitations are documented.
- No false precision or unsupported values are implied.

### AI Coding Agent prompt — Milestone 5

> Implement only Milestone 5. Add an optional interpolated heatmap based on the confirmed measured points. Keep measured-point mode available and clearly distinguish actual data from estimated areas. Select and document a defensible interpolation method for the actual point geometry. Overlay measured points, use consistent comparison scales, and avoid unsupported extrapolation. Do not add symmetry-assisted estimates in this milestone. Test edge cases and update PROGRESS.md.

## Milestone 6 — Advanced analysis and refinements

**Goal:** Add useful advanced analysis only where the source data supports it.

Potential tasks, selected individually:
- Within-sweep frequency-response variability.
- Spatial variability between measurement locations.
- More detailed Clarity/decay comparisons.
- Symmetry-assisted estimates, if justified.
- Additional measurement session support, including a future true both-speakers-playing session.
- Further technical detail and downloadable reports.

Important: symmetry-assisted estimates must remain separate from measured and interpolated values. A future combined L+R measurement must be a real measurement, not a synthetic average.

Acceptance criteria:
- Every new metric has a documented definition and validated source.
- The UI distinguishes measured, calculated, interpolated, and symmetry-assisted data.
- Advanced controls do not overwhelm the default experience.

### AI Coding Agent prompt — Milestone 6

> Review the validated dataset and project methodology. Propose a small list of advanced analyses that are genuinely supported by the data. Do not implement all ideas at once. Select one approved item, implement it with tests and clear explanations, and update the methodology and PROGRESS.md. Keep measured, calculated, interpolated, and symmetry-assisted data distinct. Do not infer a combined speaker response from separate L/R curves.

## Milestone 7 — Publication and handoff

**Goal:** Publish the static site using GitHub Pages and document maintenance.

Tasks:
- Confirm public repository contents are intended for public release, including MDAT files.
- Confirm no secrets or personal information are included.
- Add a GitHub Pages deployment workflow suitable for the selected site build.
- Test the production build.
- Publish only after user review.
- Document how to update data and redeploy.

Acceptance criteria:
- Site builds reproducibly.
- GitHub Pages deployment succeeds.
- Public downloads work.
- README explains how to run locally, update data, and resume work.

### AI Coding Agent prompt — Milestone 7

> Implement only Milestone 7 after the user has reviewed and approved the local site. Configure GitHub Pages deployment for the existing static site. Do not add paid services or a backend. Check that raw and processed downloads are intentionally public, verify there are no secrets, test the production build, and document repository settings and deployment steps for Windows/GitHub. Update PROGRESS.md.

## Suggested Git checkpoints

Commit after each stable milestone, for example:
- `docs: add project plan and methodology`
- `audit: document REW source data`
- `data: add validated processed measurements`
- `web: add initial comparison views`
- `web: add frequency explanations`
- `web: add measured floor plan`
- `web: add interpolated heatmap`
- `deploy: publish with GitHub Pages`

Do not commit incomplete or unvalidated extracted datasets as if they were final.
