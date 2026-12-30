$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path @((Join-Path $root 'processing/CombinedDerived.cs'), (Join-Path $root 'processing/ComparisonBins.cs'), (Join-Path $root 'processing/LogFrequencyAveraging.cs'))
function Assert-Near([double]$Actual, [double]$Expected) {
    if ([math]::Abs($Actual-$Expected) -gt 1e-9) { throw "Expected $Expected, got $Actual" }
}
$same = [CombinedDerived]::Magnitudes(70,0,70,0)
Assert-Near (20*[math]::Log10($same[0])) (20*[math]::Log10(2))
Assert-Near $same[1] 1
Assert-Near $same[2] 1
$opposite = [CombinedDerived]::Magnitudes(70,0,70,180)
Assert-Near $opposite[0] 0
Assert-Near $opposite[1] 1
Assert-Near $opposite[2] 0
$unequal = [CombinedDerived]::Magnitudes(70,0,50,180)
Assert-Near $unequal[0] 0.9
Assert-Near $unequal[1] ([math]::Sqrt(1.01/2))
Assert-Near $unequal[2] 0.45
# A shared reference is applied after summation, preserving the gain.
$reference = 65.0
Assert-Near (($same[3] + 20*[math]::Log10($same[0]) - $reference) - (70-$reference)) (20*[math]::Log10(2))
$rejected = $false
try { [CombinedDerived]::Magnitudes([double]::NaN,0,70,0) | Out-Null } catch { $rejected = $true }
if (!$rejected) { throw 'Nonfinite input accepted' }
$report = Get-Content -Raw (Join-Path $root 'data/validation/combined-stage-1.json') | ConvertFrom-Json
$statuses = @()
$temp = Join-Path ([IO.Path]::GetTempPath()) ('combined-derived-' + [guid]::NewGuid().ToString('N') + '.json')
foreach ($number in 1..10) {
    $p = $report.pairs | Where-Object { $_.session -eq 'old' -and $_.location_id -eq $number }
    $statuses += $p.status
    if ($number -eq 1) {
        $fraction = [CombinedDerived]::CheckRew((Join-Path $root $p.L.export), (Join-Path $root $p.R.export), (Join-Path $root $p.rew_sum))
        Assert-Near $fraction ($p.comparison.within_0_5_db / $p.comparison.non_null)
        if ($fraction -lt 0.95) { throw 'REW agreement failed' }
    }
}
try {
    [CombinedDerived]::Build((Join-Path $root 'data/processed/measurements.json'), $temp, [string[]]$statuses)
    $rebuilt = Get-Content -Raw $temp | ConvertFrom-Json
    if (@($rebuilt.pairs).Count -ne 10 -or @($rebuilt.pairs | Where-Object session -ne 'old').Count) {
        throw 'Rebuild reintroduced a prediction for the withdrawn session.'
    }
    $frequencyStep = $rebuilt.frequency_hz[1] / $rebuilt.frequency_hz[0]
    if ($rebuilt.method_version -ne 2 -or $rebuilt.frequency_hz.Count -ne 180 -or
        $rebuilt.frequency_hz[0] -le 150 -or
        [math]::Abs($rebuilt.frequency_hz[0] / [math]::Sqrt($frequencyStep) - 150) -gt 1e-8) {
        throw 'Combined display must use Stage 3 bins starting at 150 Hz.'
    }
    if ((Get-FileHash $temp).Hash -ne (Get-FileHash (Join-Path $root 'data/derived/combined-stage-2.json')).Hash) {
        throw 'Combined derived rebuild differs.'
    }
    $historical = Get-Content -Raw (Join-Path $root 'data/derived/combined-stage-2.json') | ConvertFrom-Json
    if (@($historical.pairs | Where-Object session -eq 'old').Count -ne 10 -or
        @($historical.pairs | Where-Object session -ne 'old').Count) { throw 'Historical output must contain only Old predictions.' }
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Force }
}
Write-Output 'Combined derived history and guard checks passed.'
