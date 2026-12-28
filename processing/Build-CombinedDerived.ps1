param(
    [string]$InputPath = (Join-Path $PSScriptRoot '../data/processed/measurements.json'),
    [string]$ValidationPath = (Join-Path $PSScriptRoot '../data/validation/combined-stage-1.json'),
    [string]$OutputPath = (Join-Path $PSScriptRoot '../data/derived/combined-stage-2.json')
)
$ErrorActionPreference = 'Stop'
$report = Get-Content -Raw -Encoding UTF8 -LiteralPath $ValidationPath | ConvertFrom-Json
$statuses = @(foreach ($session in @('old','new')) {
    foreach ($number in 1..10) {
        $matches = @($report.pairs | Where-Object { $_.session -eq $session -and $_.location_id -eq $number })
        if ($matches.Count -ne 1 -or $matches[0].L.id -ne "$session-L-$number" -or $matches[0].R.id -ne "$session-R-$number") {
            throw "Invalid validation pair $session $number"
        }
        if ($matches[0].status -eq 'pass' -and $null -eq $matches[0].usable_range_hz) {
            throw 'Passed pair requires an approved range'
        }
        # This stage supports whole-grid diagnostics only. A partial range cannot authorize the whole grid.
        if ($matches[0].status -eq 'pass') { throw 'Review approved ranges before enabling public predictions' }
        [string]$matches[0].status
    }
})
Add-Type -Path (Join-Path $PSScriptRoot 'CombinedDerived.cs')
$parent = Split-Path -Parent ([IO.Path]::GetFullPath($OutputPath))
if (!(Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent | Out-Null }
[CombinedDerived]::Build((Resolve-Path -LiteralPath $InputPath).Path, [IO.Path]::GetFullPath($OutputPath), [string[]]$statuses)
Write-Output "Wrote $OutputPath"
