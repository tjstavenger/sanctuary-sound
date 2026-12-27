# GitHub Pages and maintenance

## Publication scope

The Pages build copies the website, processed JSON and CSV, original MDAT
files, both floor plans, location notes and the listed project documents.
These are intended public downloads. The full REW text-export collection
remains in the public repository but is not copied into the Pages artifact.
The publication list is in `processing/Build-Pages.ps1`.

Review the publication list and source files before releasing new data.
MDAT files are preserved as supplied. Their internal metadata has not been
fully decoded, so the build does not certify that it contains no personal
information. Review the originals in REW before approving publication.

## Build and check on Windows 11

From the repository root, choose a new output directory and run

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-Pages.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-PagesBuild.ps1 -ExistingBuildDirectory .\dist\pages

The build refuses to overwrite an existing output directory. Delete the
previous `dist\pages` build in File Explorer or specify a new directory with
`-OutputDirectory`. Running `Test-PagesBuild.ps1` without arguments builds
twice in a temporary directory and compares the output. It also checks links
and verifies selected published files against their originals.

For interactive preview use the local server instructions in the README.
The Pages artifact keeps the same `webapp/`, `data/`, `docs/` and
`source-data/` layout. Its root page opens `webapp/`.

## Enable and release

1. Review the pull request, local preview, public files and validation results.
2. In GitHub, open **Settings → Pages → Build and deployment** and select
   **GitHub Actions** as the source. Ensure Actions is enabled for the repository.
3. After approval, merge the pull request into `main`. The workflow validates
   the site, builds the artifact and deploys it from `main`. Pull requests only
   validate and build. A manual run from `main` can redeploy the same revision.
4. Check **Actions** for the deployment result and open the Pages URL shown
   by the `github-pages` environment. Check the chart, floor map and downloads.

The workflow uses the GitHub-hosted Windows and Ubuntu runners and GitHub Pages.
No backend or paid service is required for this static site. See
[GitHub's custom workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Update measurements

Keep the original MDAT files unchanged. Add validated REW exports and update
the processing configuration and provenance as described in `DATA_FORMAT.md`.
From separate PowerShell processes, run

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-RewData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-ProcessedData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-ComparisonData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\processing\Build-FloorData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-ComparisonData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-FloorData.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-LocalSite.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tests\Test-PagesBuild.ps1
    node .\tests\Test-Comparison.js
    node .\tests\Test-Interpolation.js

Review generated changes, including measurement identities, normalization and
location mapping. Commit the processed data and website data on a feature
branch, open a PR targeting `main`, and review the build before merging.
For the next task, read `AGENTS.md`, `PROGRESS.md` and the implementation plan.
