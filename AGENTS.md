# Instructions for AI Coding Agent

## Project purpose
Build the Lord of Life Sanctuary Sound Explorer: a simple, public, static website comparing old and new sanctuary loudspeaker measurements from REW.

## Working style
- Work only on the milestone explicitly requested by the user.
- Keep tasks small and independently verifiable.
- Before editing, inspect the existing project and read `README.md`, `PROGRESS.md`, and the relevant project documents.
- Do not redo completed work without a clear reason.
- Prefer straightforward, maintainable solutions over frameworks or infrastructure that add little value.
- Do not introduce paid services, databases, cloud processing, authentication, or a complex measurement-import workflow.
- Explain commands for Windows 11 (PowerShell preferred).
- After each task, run relevant tests/checks and report their results.
- Update `PROGRESS.md` with completed work, files changed, validation performed, known issues, and the next recommended task.
- Do not silently change project decisions. Explain proposed changes first.

## Data integrity and acoustics
- Treat original `.mdat` files in `source-data/rew/` as immutable source data.
- Do not claim the REW file contents have been fully parsed until extraction has been implemented and validated against REW or a trustworthy export.
- First investigate the actual `.mdat` structure and determine what can be extracted reliably.
- Keep excluded averages and non-spatial measurements out of analysis datasets.
- Keep left and right speaker measurements separate.
- Never synthesize a both-speakers-playing response by averaging separate left/right SPL magnitudes.
- A separately labeled L+R prediction may use complex pressure summation only for pairs and ranges with confirmed timing and level evidence. See the combined speaker plan.
- The 10 measurement positions are distributed locations, not necessarily mirrored or paired left/right locations.
- Playback SPL/calibration level may differ between sessions. Do not make unsupported absolute loudness claims across sessions.
- Compare relative frequency-response shape only with a documented and consistent normalization method.
- Analyze within-sweep frequency variation separately from location-to-location spatial variation.
- Distinguish direct measurements, calculated metrics, interpolated estimates, and symmetry-assisted estimates in data and UI.
- Do not infer speech intelligibility from SPL alone. Explain limitations of C50/C80/RT metrics.
- Only display Clarity, RT60, or other metrics if their source data and calculation are validated.

## User experience
- Audience: church sound team with some audio experience and interested congregation members.
- Keep the default experience uncluttered, accessible, and understandable without audio-engineering knowledge.
- Use plain-language explanations first; provide expandable technical detail and links to authoritative references.
- Avoid excessive controls, animations, jargon, and dashboard clutter.
- Provide Old, New, and Difference views where comparisons are valid.
- Keep left/right selection separate.
- Support measured-point display and, later, optional clearly labeled interpolation.

## Repository and deployment
- Target: static website hosted with GitHub Pages.
- Public repository and public downloads are intentional.
- Keep raw `.mdat` files and floor-plan sources in the repository unless the user changes this decision.
- Do not add secrets, credentials, or personal information.
- Keep processed datasets in version control.
- Do not configure deployment until the site builds locally and the user approves the deployment milestone.

## Git branch and pull-request workflow

- Use a separate feature branch and pull request targeting main for each milestone. Never implement a milestone directly on main.
- Start from the latest merged main. Use names such as milestone/0-data-audit.
- Keep tests, documentation, and PROGRESS.md updates on the milestone branch. Include a summary, validation results, and limitations in the PR.
- Wait for user review and merge approval before merging or starting the next milestone. Multiple tasks within a milestone may share its branch and PR.
- Establish the initial project baseline on main before Milestone 0. Ask the user before publishing or merging the baseline.
## Completion discipline
At the end of each task:
1. Summarize exactly what changed.
2. List tests/checks and whether they passed.
3. Identify unresolved questions or limitations.
4. Update `PROGRESS.md`.
5. Suggest only the next small task; do not begin it automatically.
