$ErrorActionPreference = 'Stop'
Add-Type -Path (Join-Path $PSScriptRoot '../processing/CombinedValidation.cs')
function Assert-Near([double]$Actual, [double]$Expected) {
    if ([Math]::Abs($Actual - $Expected) -gt 0.00000001) { throw "Expected $Expected, got $Actual" }
}
Assert-Near ([CombinedValidation]::Magnitude(70,0,70,0)) 1
Assert-Near ([CombinedValidation]::Magnitude(70,0,70,180)) 0
Assert-Near ([CombinedValidation]::Magnitude(70,0,50,0)) 1
Assert-Near ([CombinedValidation]::Magnitude(70,0,50,180)) (0.9 / 1.1)
$report = Get-Content -Raw (Join-Path $PSScriptRoot '../data/validation/combined-stage-1.json') | ConvertFrom-Json
if ($report.pairs.Count -ne 20) { throw 'Expected 20 pairs' }
foreach ($session in @('old','new')) {
    $pairs = @($report.pairs | Where-Object session -eq $session)
    if ($pairs.Count -ne 10 -or @($pairs.location_id | Sort-Object -Unique).Count -ne 10) { throw 'Invalid locations' }
    foreach ($pair in $pairs) {
        if ($pair.L.id -ne "$session-L-$($pair.location_id)" -or $pair.R.id -ne "$session-R-$($pair.location_id)") { throw 'Invalid pair' }
        if ($pair.status -ne 'pass' -or $pair.physical_reference -ne 'confirmed' -or
            $pair.usable_range_hz.Count -ne 2 -or !$pair.review_basis) { throw 'Missing reviewed approval' }
        $basis = if ($pair.location_id -eq 1) { 'Direct REW sum comparison' } else { 'Method validated on representative pairs' }
        if ($pair.review_basis -ne $basis) { throw 'Incorrect review basis' }
        if ($pair.location_id -ne 1 -and $null -ne $pair.comparison) { throw 'Unexpected individual REW comparison' }
    }
    $comparison = ($pairs | Where-Object location_id -eq 1).comparison
    if ($comparison.rows -ne 54477 -or $comparison.non_null -eq 0 -or $comparison.within_0_5_db / $comparison.non_null -lt 0.95) { throw 'REW target failed' }
}
Write-Output 'Combined validation checks passed.'
