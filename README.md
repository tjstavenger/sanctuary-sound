# Lord of Life Sanctuary Sound Explorer

A staged, static website project for exploring REW measurements from Lord of Life's old and new sanctuary loudspeaker systems.

## Run the local comparison site on Windows 11

From the repository root in PowerShell, run

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Serve-Comparison.ps1

Open [the local comparison page](http://127.0.0.1:8000/sanctuary-sound/webapp/).
Press Ctrl+C in PowerShell to stop the server. Use `-Port 8001` if port 8000
is already in use. The server is intended for local preview only.

The chart data is checked in. After rebuilding the processed measurements,
regenerate it and run the data checks in separate PowerShell processes

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-ComparisonData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-ComparisonData.ps1

If Node.js is installed, also run `node tests/Test-Comparison.js` to check
the comparison calculations. See [chart methodology](docs/COMPARISON_WEBSITE.md)
for the display calculations and limitations.

The L+R explorer uses measured December 29 responses for New and historical
predictions for Old. Rebuild it with
`powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-CombinedExplorer.ps1`.
See the chart methodology for the historical prediction limitations.

## Build for GitHub Pages

From the repository root in PowerShell, run

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-Pages.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-PagesBuild.ps1 -ExistingBuildDirectory .\dist\pages

The build requires a new output directory. See [publication and maintenance](docs/PUBLICATION.md)
for release approval, GitHub settings, data updates and redeployment. Read
`AGENTS.md` and `PROGRESS.md` before resuming work.

The intended audience is the church sound team and interested congregation members. The experience should be simple and welcoming by default, with optional deeper technical explanations.

## Source files

1. Keep the retained original REW `.mdat` files in `source-data/rew/`.
2. Copy the original, unannotated sanctuary blueprint into `source-data/floorplan/`.
3. Add your annotated working copy of the floor plan to the same folder.
4. Keep the original files unchanged. Do not overwrite or edit the source measurements.
5. Follow `docs/IMPLEMENTATION_PLAN.md` one milestone at a time.

Suggested filenames (rename if needed, then update the project configuration/documentation):
- `source-data/rew/old-speakers-2026-01-03.mdat`
- `source-data/rew/sanctuary-2026-12-29-raw.mdat`
- `source-data/rew/sanctuary-2026-12-29-lr.mdat`
- `source-data/floorplan/sanctuary-original.png`
- `source-data/floorplan/sanctuary-annotated.png`

## Important data rules

- The analysis uses the January 3 Old session and the December 29 New retake.
- A prior New session was intentionally discarded and is not retained or used.
- Use the numbered left/right measurements as the intended spatial dataset.
- Keep left- and right-speaker measurements separate.
- Do not fabricate a combined L+R response by averaging SPL curves.
- Do not assume that the 10 measurement positions are paired across the room.
- Treat absolute SPL comparisons between sessions as uncertain because playback/calibration levels may not have been recorded.
- Prioritize relative frequency-response shape, spatial consistency, and frequency-response variability.
- Clearly distinguish measured values from interpolated or symmetry-assisted estimates.

## Suggested workflow

- Inspect and validate the REW data before building visualizations.
- Commit working milestones to Git.
- Update `PROGRESS.md` at the end of every AI Coding Agent task.
- Keep AI Coding Agent tasks narrow. Use the exact milestone prompt in `docs/IMPLEMENTATION_PLAN.md` as a starting point.
