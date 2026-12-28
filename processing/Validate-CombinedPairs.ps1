param([string]$OutputPath = (Join-Path $PSScriptRoot '../data/validation/combined-stage-1.json'))
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path (Join-Path $PSScriptRoot 'CombinedValidation.cs')
$rows = Import-Csv (Join-Path $root 'data/processed/measurements.csv')
$pairs = @()
foreach ($session in @('old','new')) {
    foreach ($number in 1..10) {
        $sides = @{}
        foreach ($side in @('L','R')) {
            $matches = @($rows | Where-Object { $_.session -eq $session -and $_.speaker -eq $side -and [int]$_.number -eq $number })
            if ($matches.Count -ne 1) { throw "Expected one $session $side $number" }
            $row = $matches[0]
            $expected = if ($session -eq 'old') { "$number $side Jan 3" } else { "$side $number Dec 26" }
            if ($row.original_name -cne $expected -or $row.id -ne "$session-$side-$number") { throw 'Unexpected identity' }
            $header = @(Get-Content -LiteralPath (Join-Path $root $row.spl_export) -TotalCount 13)
            if (($header -contains "* Measurement: $expected") -ne $true) { throw 'Header name mismatch' }
            $note = ($header | Where-Object { $_ -like '* Note:*' }) -join ''
            $delay = $null
            if ($note -match 'Delay (-?[\d.]+) ms') { $delay = [double]::Parse($Matches[1], [Globalization.CultureInfo]::InvariantCulture) }
            $reference = if ($note -match 'relative to (.+)$') { $Matches[1] } else { 'unavailable' }
            $sides[$side] = [ordered]@{
                id=$row.id; name=$row.original_name; export=$row.spl_export
                source=($header | Where-Object { $_ -like '* Source:*' }) -join ''
                format=($header | Where-Object { $_ -like '* Format:*' }) -join ''
                estimated_ir_delay_ms=$delay; reference=$reference
                gain_polarity_ir_shift_windows='not established by SPL export'
            }
        }
        $pairs += [ordered]@{
            session=$session; location_id=$number; L=$sides.L; R=$sides.R
            numerical_status='not compared'; physical_reference='unconfirmed'
            status='fail'; usable_range_hz=$null
        }
    }
}
foreach ($session in @('old','new')) {
    $pair = $pairs | Where-Object { $_.session -eq $session -and $_.location_id -eq 1 }
    $sumPath = "source-data/rew/exports/combined-validation/$session-pair-1-sum.txt"
    $header = @(Get-Content -LiteralPath (Join-Path $root $sumPath) -TotalCount 13)
    $expectedNote = "A = $($pair.L.name) B = $($pair.R.name)"
    if (!(($header -join "`n").Contains($expectedNote)) -or !($header -contains '* Smoothing: None')) { throw 'Unexpected REW sum header' }
    $result = [CombinedValidation]::Compare((Join-Path $root $pair.L.export), (Join-Path $root $pair.R.export), (Join-Path $root $sumPath))
    $pair.numerical_status = if ($result.non_null -gt 0 -and $result.within_0_5_db / $result.non_null -ge 0.95) { 'percentage target met; flags require review' } else { 'target failed' }
    $pair.status = if ($pair.numerical_status -like 'percentage target met*') { 'partial' } else { 'fail' }
    $pair['rew_sum'] = $sumPath
    $pair['comparison'] = $result
}
$report = [ordered]@{
    schema_version=1
    assumptions=@('User confirmed consecutive sweeps at the same microphone placement, equal amplifier settings and evenly distributed mono signal.', 'Reference geometry, actual IR shifts, gain, polarity and window settings require REW or session evidence.', 'Floor placement is unconfirmed; old/new physical matching is not established.')
    rules=@{ near_null='predicted magnitude below 0.1 times sum of input magnitudes'; db_tolerance=0.5; required_fraction=0.95; diagnostic_error=0.03; diagnostic_denominator='sum of input magnitudes' }
    pairs=$pairs
}
$parent = Split-Path -Parent $OutputPath
if (!(Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent | Out-Null }
$report | ConvertTo-Json -Depth 12 | Set-Content -Encoding UTF8 -LiteralPath $OutputPath
Write-Output "Audited $($pairs.Count) pairs; wrote $OutputPath"
