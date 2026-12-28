$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path (Join-Path $root 'processing/CombinedDerived.cs')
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
foreach ($session in @('old','new')) {
    foreach ($number in 1..10) {
        $p = $report.pairs | Where-Object { $_.session -eq $session -and $_.location_id -eq $number }
        $statuses += $p.status
        if ($number -eq 1) {
            $fraction = [CombinedDerived]::CheckRew((Join-Path $root $p.L.export), (Join-Path $root $p.R.export), (Join-Path $root $p.rew_sum))
            Assert-Near $fraction ($p.comparison.within_0_5_db / $p.comparison.non_null)
            if ($fraction -lt 0.95) { throw 'REW agreement failed' }
        }
    }
}
$temp = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $temp | Out-Null
try {
    $output = Join-Path $temp 'derived.json'
    $inputFile = Join-Path $root 'data/processed/measurements.json'
    [CombinedDerived]::Build($inputFile,$output,[string[]]$statuses)
    $checked = Join-Path $root 'data/derived/combined-stage-2.json'
    if ((Get-FileHash $output).Hash -ne (Get-FileHash $checked).Hash) { throw 'Build differs from checked-in output' }
    $data = Get-Content -Raw $output | ConvertFrom-Json
    if ($data.pairs.Count -ne 20 -or $data.frequency_hz.Count -ne 180) { throw 'Unexpected dimensions' }
    foreach ($pair in $data.pairs) {
        if (!$pair.public_prediction_allowed -or $pair.left_id -ne "$($pair.session)-L-$($pair.location_id)" -or $pair.right_id -ne "$($pair.session)-R-$($pair.location_id)") { throw 'Invalid pair' }
        if ($pair.sample_count.Count -ne 180 -or $pair.predicted_sum_relative_db.Count -ne 180) { throw 'Invalid bins' }
        if (($pair.sample_count | Measure-Object -Sum).Sum -ne 54477) { throw 'Incomplete coverage' }
        foreach ($v in $pair.sample_count) { if ($v -le 0) { throw 'Empty bin' } }
    }
    $rejected = $false
    try { [CombinedDerived]::Build($inputFile,$output,[string[]]@('fail')) } catch { $rejected = $true }
    if (!$rejected) { throw 'Missing pair status accepted' }
    $broken = Join-Path $temp 'broken.json'
    $raw = [IO.File]::ReadAllText($inputFile)
    [IO.File]::WriteAllText($broken, $raw.Replace('"id":"old-L-1"','"id":"missing"'))
    $rejected = $false
    try { [CombinedDerived]::Build($broken,$output,[string[]]$statuses) } catch { $rejected = $true }
    if (!$rejected) { throw 'Missing pair accepted' }
    [IO.File]::WriteAllText($broken, [regex]::Replace($raw, '"spl_db":\[[^,]+,', '"spl_db":[', 1))
    $rejected = $false
    try { [CombinedDerived]::Build($broken,$output,[string[]]$statuses) } catch { $rejected = $true }
    if (!$rejected) { throw 'Mismatched grid accepted' }
} finally { Remove-Item -LiteralPath $temp -Recurse -Force }
Write-Output 'Combined derived checks passed.'
