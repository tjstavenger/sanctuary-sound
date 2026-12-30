param([string]$OutputDirectory = (Join-Path $PSScriptRoot '../dist/pages'))

$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$output = [IO.Path]::GetFullPath($OutputDirectory)
if (Test-Path -LiteralPath $output) {
    throw "Output already exists: $output. Choose a new empty path or remove the previous build first."
}

# Explicit publication list. Keep the repository-relative layout used by the site.
$files = @(
    'webapp/index.html', 'webapp/styles.css', 'webapp/comparison.js',
    'webapp/combined.js', 'webapp/hover.js', 'webapp/combined-data.json',
    'webapp/interpolation.js', 'webapp/floor.js', 'webapp/comparison-data.json',
    'webapp/floor-data.json', 'webapp/floor-locations.json', 'webapp/floor-bands.json',
    'data/processed/measurements.json', 'data/processed/measurements.csv',
    'data/processed/decay-bands.csv',
    'source-data/rew/old-speakers-2026-01-03.mdat',
    'source-data/rew/sanctuary-2026-12-29-raw.mdat',
    'source-data/rew/sanctuary-2026-12-29-lr.mdat',
    'source-data/floorplan/sanctuary-original.png',
    'source-data/floorplan/sanctuary-annotated.png',
    'source-data/floorplan/locations.txt',
    'docs/COMPARISON_WEBSITE.md', 'docs/DATA_FORMAT.md',
    'docs/ACOUSTIC_METHODOLOGY.md', 'docs/DATA_AUDIT.md',
    'docs/PROJECT_SPEC.md', 'docs/IMPLEMENTATION_PLAN.md'
)
foreach ($file in $files) {
    if (-not (Test-Path -LiteralPath (Join-Path $root $file) -PathType Leaf)) {
        throw "Missing publication file: $file"
    }
}
foreach ($file in $files) {
    $destination = Join-Path $output $file
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($destination)) | Out-Null
    Copy-Item -LiteralPath (Join-Path $root $file) -Destination $destination
}
$entry = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=webapp/"><title>Sanctuary Sound Explorer</title></head><body><a href="webapp/">Open the Sanctuary Sound Explorer</a></body></html>'
[IO.File]::WriteAllText((Join-Path $output 'index.html'), $entry, [Text.UTF8Encoding]::new($false))
Write-Host "Pages build created at $output ($($files.Count + 1) files)."
