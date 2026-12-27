# Data Format — To Be Finalized After the REW Audit

Do not implement a final schema until Milestone 0 establishes what the REW files actually contain.

The processed dataset should, where available, preserve:
- Session ID and date.
- Speaker system identity (old/new).
- Original REW measurement name.
- Left/right speaker identity.
- Physical measurement location ID.
- Frequency axis and units.
- SPL magnitude and any validated phase data.
- Clarity and decay metrics with exact metric names and units.
- Source file and extraction provenance.
- Normalization method, if normalized data are generated.
- Data status: measured, calculated, interpolated, or symmetry-assisted.
- Missing/unavailable fields without substituting invented values.

Keep source curves and normalized comparison curves separate. Keep the floor-plan geometry and measurement-point coordinates separate from the acoustic data.
