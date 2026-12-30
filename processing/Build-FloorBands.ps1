param(
    [string]$InputPath = (Join-Path $PSScriptRoot '../data/processed/measurements.json'),
    [string]$OutputPath = (Join-Path $PSScriptRoot '../webapp/floor-bands.json'),
    [string]$ProjectionPath = (Join-Path $PSScriptRoot '../webapp/combined-data.json'),
    [string]$ValidationPath = (Join-Path $PSScriptRoot '../data/validation/combined-stage-1.json')
)
$ErrorActionPreference = 'Stop'
$projection = Get-Content -Raw -Encoding UTF8 -LiteralPath $ProjectionPath | ConvertFrom-Json
$validation = Get-Content -Raw -Encoding UTF8 -LiteralPath $ValidationPath | ConvertFrom-Json
if ($projection.schema_version -ne 1) { throw 'Unsupported projection.' }
$approvals = @(foreach ($pair in @($projection.pairs | Where-Object { $_.session -eq 'old' })) {
    $matches = @($validation.pairs | Where-Object { $_.session -eq $pair.session -and $_.location_id -eq $pair.location_id })
    if ($matches.Count -ne 1) { throw 'Missing or duplicate validation.' }
    $e = $matches[0]
    $range = @($e.usable_range_hz)
    if ($e.status -ne 'pass' -or $e.physical_reference -ne 'confirmed' -or
        $e.L.id -ne "$($pair.session)-L-$($pair.location_id)" -or
        $e.R.id -ne "$($pair.session)-R-$($pair.location_id)" -or
        $range.Count -ne 2 -or $range[0] -le 0 -or $range[1] -le $range[0] -or
        $pair.usable_range_hz[0] -ne $range[0] -or $pair.usable_range_hz[1] -ne $range[1]) {
        throw 'Invalid prediction approval.'
    }
    $culture = [Globalization.CultureInfo]::InvariantCulture
    "$($pair.session)-$($pair.location_id):$(([double]$range[0]).ToString('R',$culture)):$(([double]$range[1]).ToString('R',$culture))"
})
Add-Type -Path @((Join-Path $PSScriptRoot 'CombinedDerived.cs'), (Join-Path $PSScriptRoot 'ComparisonBins.cs'), (Join-Path $PSScriptRoot 'FloorBands.cs'), (Join-Path $PSScriptRoot 'LogFrequencyAveraging.cs'))
[FloorBands]::Build((Resolve-Path -LiteralPath $InputPath).Path, [IO.Path]::GetFullPath($OutputPath), [string[]]$approvals)
Write-Output "Wrote $OutputPath"
