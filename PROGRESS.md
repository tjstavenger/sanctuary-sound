# Project Progress

## Current status

Milestones 0–6 are merged. Milestone 7 is in progress on
`milestone/7-publication-handoff`. Publication awaits user review and merge
approval.

## Last completed task

Added a reproducible Pages package builder, publication checks and a GitHub
Actions workflow. Pull requests build and validate the site. Deployment runs
only from `main` after the build passes. Added original REW and floor-plan
download links and documented Windows builds, data updates and release steps.

## Files changed

- processing/Build-Pages.ps1, tests/Test-PagesBuild.ps1
- .github/workflows/pages.yml, webapp/index.html
- README.md, docs/PUBLICATION.md, PROGRESS.md

## Validation performed

- Processed data, comparison data, floor data and local site PowerShell checks passed.
- Comparison and interpolation JavaScript checks passed in the available JavaScript runtime.
- Pages build checks passed, including repeat-build hashes, page links and selected source hashes.
- Git whitespace check passed.

## Known issues / open questions

GitHub-hosted workflow and live Pages deployment remain unverified until the PR
runs and an approved merge publishes it. Pages must be enabled with GitHub
Actions as the source. Original MDAT metadata has not been fully decoded.
Review the originals in REW for personal information before release. Floor-plan
mapping remains provisional.

## Next recommended task

Review the PR and public files, then enable Pages and approve the release when
ready. Do not merge without user approval.
