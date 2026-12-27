# Project Specification
## Lord of Life Sanctuary Sound Explorer

## 1. Purpose

Create a public, easy-to-use website that helps Lord of Life's congregation and sound team understand how the sanctuary's sound changed after the loudspeaker replacement.

The central question is:

> How evenly and consistently does the new speaker system reproduce sound throughout the sanctuary, and how does it compare with the old system?

The project's greatest value is expected to come from spatial visualizations: showing measured acoustic results at actual seating locations and, later, offering clearly identified interpolated maps.

## 2. Audience and presentation

Primary audiences:
- Church sound team members with some audio experience, but not necessarily professional sound engineers.
- Interested congregation members who may have little knowledge of audio measurements.

Design principles:
- Plain-language explanations first.
- A simple, uncluttered opening page.
- Technical detail available progressively through expandable explanations and links.
- Avoid a fidgety interface, excessive controls, jargon, and unnecessary animation.
- Use a clean, light, neutral visual style with restrained, consistent colors.
- Make charts and labels readable on ordinary desktop and mobile screens.

## 3. Opening-page content

Include a concise introduction explaining that the sanctuary received a new sound system to improve speech clarity and provide more consistent coverage. Explain that the project compares measurements taken before and after the replacement.

Do not state conclusions as facts until the data analysis supports them. The congregation's positive feedback can be described as subjective feedback, not as a measured result.

Suggested introductory wording:

> Our sanctuary recently received a new sound system to improve speech clarity and provide more consistent sound throughout the seating area. This project explores measurements taken before and after the replacement, showing how the sound has changed and what those changes may mean for our congregation.

## 4. Measurement sessions and source data

Known sessions:
- Old speakers: January 3, 2026 (`sanctuary-avg.mdat` was the original uploaded filename).
- New speakers: December 26, 2026 (`sanctuary-2026-avg.mdat` was the original uploaded filename).

The project should retain the original `.mdat` files as immutable source data.

The intended spatial data consists of the numbered left/right measurements at 10 distributed physical locations. Exclude the new-session measurement named `R Far Field Dec 26` from spatial comparisons. REW RMS/vector averages may be useful as references, but they are not additional physical locations.

The user has written descriptions of exact chair locations and will add an annotated floor plan. The original blueprint's chair layout is outdated and must not be treated as the current seating plan.

## 5. Measurement procedure and comparability

Known conditions/procedure:
- Same sanctuary and furniture.
- Same calibrated Behringer ECM8000 microphone.
- Microphone height, orientation, and physical locations kept consistent.
- Same REW workflow, frequency range, and sweep length.
- Old and new speakers mounted within inches of each other.
- Same mixer, amplification, and processing, with the speakers being the principal system change.
- No EQ in either session.
- Room empty except for the user and spouse.
- HVAC off; doors closed.
- Both sessions occurred during Christmas season with the same tree and decorations.

Important limitation:
- Playback SPL/calibration level was not recorded and may have differed.
- Therefore, absolute loudness comparisons between sessions are not reliable unless the source files contain trustworthy calibration information that resolves this uncertainty.

Primary comparison dimensions:
1. Relative frequency-response balance/shape.
2. Frequency-response variation within a sweep.
3. Spatial variation between measurement locations at a given frequency or band.
4. Left/right differences within each session.
5. Old/new differences using a documented, consistent normalization approach.

Do not conflate within-sweep frequency variation with spatial variation between seats.

## 6. Metrics and analysis

Initial metric families:
- SPL / frequency response.
- Clarity (e.g., C50, C80, D50, if present and validated).
- RT60 and related decay metrics (e.g., EDT, T20, T30, if present and validated).

The data audit must determine what the `.mdat` files actually contain and what can be extracted or calculated reliably. Do not promise that every metric is available at every location.

Explanations:
- SPL: describe relative level across frequency; explain peaks/dips in accessible language.
- Clarity: explain early-arriving sound versus later reflections; clarify that the metric is an indicator, not a direct listener intelligibility test.
- RT60: explain how sound decays in the room; clarify frequency dependence and measurement limitations.
- Frequency bands: allow exploration of ranges and explain broad speech/music relevance, excess, and deficiency in plain language. Avoid implying that individual letters map neatly to single frequency bands; speech sounds span ranges and depend on context.

Provide external links to authoritative technical references, preferably REW documentation, standards/educational resources, and carefully selected general references.

## 7. Speaker and comparison views

Keep left and right speaker measurements separate.

Provide Old, New, and Difference views where the data supports valid comparisons. Difference plots must state what is being subtracted and what normalization was applied.

Do not create a synthetic combined L+R response by averaging separate SPL magnitude curves. If the user later measures both speakers playing together, that can be added as a distinct measurement type/session.

## 8. Floor plan and spatial visualization

Use the original blueprint as the geometric background, but do not rely on its outdated chair layout.

The user will supply:
- Original unannotated floor plan.
- Annotated working copy with measurement locations and relevant room features.
- Written descriptions of the exact chair locations.

The clean website floor plan should show:
- Room outline and useful architectural geometry.
- Numbered measurement markers.
- Speaker locations.
- Altar/pulpit and other landmarks where useful.
- A clear legend and orientation.

The 10 measurement locations are distributed through the room and are not necessarily paired across the room. The room is described as symmetrical left/right, front/back, and floor/ceiling (vaulted ceiling), but geometric symmetry does not prove acoustic equivalence.

Spatial display modes:
1. Measured locations only: actual measured values shown at their physical positions.
2. Interpolated view: optional continuous visualization estimated between measurement points.
3. Potential future symmetry-assisted estimate: optional and explicitly labeled, only if methodologically justified.

Always distinguish measured values from interpolated or symmetry-assisted estimates. Avoid false precision. Interpolation methods and limitations must be documented. Do not extrapolate beyond the measured region without clear warnings.

## 9. Variability and spatial consistency

Provide separate analyses for:
- Within-sweep frequency variation: how response changes as frequency changes at a single measurement position.
- Spatial variation: how measurements differ between locations at the same frequency or within a frequency band.

Use consistent smoothing, frequency limits, and processing choices when comparing old and new systems. Explain these choices. A smoother-looking graph must not result merely from different graph settings.

## 10. Download and transparency

The repository and site will be public. Visitors may download:
- Original `.mdat` files.
- Processed JSON datasets.
- CSV exports where useful.
- Floor-plan and measurement-location data.
- Methodology and explanatory documentation.

Do not add authentication or paid services.

## 11. Technology and deployment constraints

- Local development on Windows 11.
- AI Coding Agent used locally, with tasks scoped to Free-tier usage and spread across sessions as needed.
- Python is the likely tool for REW data inspection and data processing.
- Static HTML/CSS/JavaScript website; choose a lightweight approach after the data audit.
- JSON for processed data.
- GitHub repository and GitHub Pages for public hosting.
- No database, server backend, or complex recurring import workflow is required.
- Keep the project easy to resume after interruptions.

## 12. Success criteria

The project is successful when:
- The raw source data is preserved and traceable.
- Extracted/processed data has been validated.
- The site explains the comparison without requiring audio-engineering knowledge.
- Left/right, old/new/difference comparisons are clear and technically honest.
- The floor plan accurately locates the measurements.
- Measured-point maps are available.
- Interpolation is optional and clearly marked as estimated.
- The project can be maintained and resumed through documented milestones.
