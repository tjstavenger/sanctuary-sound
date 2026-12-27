# Lord of Life Sanctuary Sound Explorer

A staged, static website project for exploring REW measurements from Lord of Life's old and new sanctuary loudspeaker systems.

The intended audience is the church sound team and interested congregation members. The experience should be simple and welcoming by default, with optional deeper technical explanations.

## Before starting

1. Copy the two original REW `.mdat` files into `source-data/rew/`.
2. Copy the original, unannotated sanctuary blueprint into `source-data/floorplan/`.
3. Add your annotated working copy of the floor plan to the same folder.
4. Keep the original files unchanged. Do not overwrite or edit the source measurements.
5. Follow `docs/IMPLEMENTATION_PLAN.md` one milestone at a time.

Suggested filenames (rename if needed, then update the project configuration/documentation):
- `source-data/rew/old-speakers-2026-01-03.mdat`
- `source-data/rew/new-speakers-2026-12-26.mdat`
- `source-data/floorplan/sanctuary-original.png`
- `source-data/floorplan/sanctuary-annotated.png`

## Important data rules

- Exclude the new-session measurement named `R Far Field Dec 26` from the spatial comparison.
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
