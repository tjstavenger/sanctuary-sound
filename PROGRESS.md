# Project Progress

## Current status

Milestones 0–7 are merged. PR #8 was approved and merged into main.
GitHub Pages is published at https://tjstavenger.github.io/sanctuary-sound/.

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
- GitHub Actions release run 52190771625 passed. Live site and download HEAD requests returned HTTP 200.
- Git whitespace check passed.

## Known issues / open questions

The release workflow passed validation, build and deployment. The live site
and public downloads returned HTTP 200. GitHub Actions reported Node.js 20
deprecation warnings for some actions. Original MDAT metadata has not been
fully decoded.
Review new originals in REW for personal information before future releases. Floor-plan
mapping remains provisional.

## Next recommended task

Review the live site and continue monitoring the Pages workflow on future changes.
