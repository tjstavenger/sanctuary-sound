param([string]$InputPath = (Join-Path $PSScriptRoot '../data/processed/measurements.json'),
      [string]$OutputPath = (Join-Path $PSScriptRoot '../webapp/comparison-data.json'))

$ErrorActionPreference = 'Stop'
$data = Get-Content -Raw -Encoding UTF8 $InputPath | ConvertFrom-Json
if ($data.schema_version -ne 1) { throw 'Unsupported processed data schema.' }
Add-Type -Path @((Join-Path $PSScriptRoot 'ComparisonBins.cs'), (Join-Path $PSScriptRoot 'LogFrequencyAveraging.cs'))
$frequency = [double[]]$data.frequency_hz
$bins = [SanctuaryComparisonBins]::new($frequency, 180, 150)
$sessions = [ordered]@{}
foreach ($session in @('old', 'new')) {
    $sessions[$session] = [ordered]@{}
    foreach ($speaker in $(if ($session -eq 'new') { @('L', 'R', 'LR') } else { @('L', 'R') })) {
        $measurements = @($data.measurements | Where-Object { $_.session -eq $session -and $_.speaker -eq $speaker })
        if ($measurements.Count -ne 10) { throw "Expected 10 measurements for $session $speaker." }
        $bandGrid = @($measurements[0].rew_metrics | Where-Object { $null -ne $_.band_hz } | ForEach-Object { $_.band_hz })
        foreach ($measurement in $measurements) {
            $currentGrid = @($measurement.rew_metrics | Where-Object { $null -ne $_.band_hz } | ForEach-Object { $_.band_hz })
            if (($currentGrid -join ',') -ne ($bandGrid -join ',')) { throw 'Inconsistent metric bands.' }
        }
        if ($sessions.old -and $session -eq 'new' -and $speaker -ne 'LR' -and ($bandGrid -join ',') -ne ($sessions.old[$speaker].bands.hz -join ',')) {
            throw 'Session band grids differ.'
        }
        $locations = @(foreach ($measurement in $measurements) {
            [ordered]@{
                number = [int]$measurement.number
                spl = @($bins.Average([double[]]$measurement.spl_db, [double]$data.session_reference_db.$session))
            }
        })
        $curves = @($locations | ForEach-Object { ,([double[]]$_.spl) })
        $spl = @(for ($i = 0; $i -lt $bins.Centers.Length; $i++) {
            [math]::Round(($curves | ForEach-Object { $_[$i] } | Measure-Object -Average).Average, 3)
        })
        # Population standard deviation across equally weighted log-frequency bins,
        # calculated for each sweep before summarizing across locations.
        $sweepSpreads = @(foreach ($curve in $curves) {
            $mean = ($curve | Measure-Object -Average).Average
            $squares = 0.0
            foreach ($value in $curve) { $squares += [math]::Pow($value - $mean, 2) }
            [math]::Sqrt($squares / $curve.Length)
        })
        $spreadStats = $sweepSpreads | Measure-Object -Average -Minimum -Maximum
        $sweepSpread = [ordered]@{
            mean_db = [math]::Round($spreadStats.Average, 3)
            min_db = [math]::Round($spreadStats.Minimum, 3)
            max_db = [math]::Round($spreadStats.Maximum, 3)
        }
        $bands = @($measurements[0].rew_metrics | Where-Object { $null -ne $_.band_hz } | ForEach-Object {
            $hz = $_.band_hz
            $rows = @($measurements | ForEach-Object { @($_.rew_metrics | Where-Object { $_.band_hz -eq $hz }) })
            $entry = [ordered]@{ hz = $hz }
            foreach ($metric in @('c50_db', 'c80_db', 't20_s')) {
                $values = @($rows | Where-Object {
                    $null -ne $_.$metric -and ($metric -ne 't20_s' -or ($_.t20_s -gt 0 -and $null -ne $_.t20_r -and [math]::Abs($_.t20_r) -ge 0.95))
                } | ForEach-Object { [double]$_.$metric })
                $entry[$metric] = if ($values.Count -eq 10) { [math]::Round(($values | Measure-Object -Average).Average, 3) } else { $null }
                $entry["${metric}_count"] = $values.Count
            }
            [pscustomobject]$entry
        })
        $sessions[$session][$speaker] = [ordered]@{
            count = 10; spl = $spl; locations = $locations; bands = $bands; sweep_spread = $sweepSpread
        }
    }
}
# The old system has a predicted L+R response only, with no measured decay bands.
$sessions.old['LR'] = [ordered]@{
    count = 0; spl = @(); bands = @(foreach ($band in $sessions.old.L.bands) {
        [ordered]@{ hz=$band.hz; c50_db=$null; c80_db=$null; t20_s=$null;
            c50_db_count=0; c80_db_count=0; t20_s_count=0 }
    }); sweep_spread = $null
}
$result = [ordered]@{ schema_version = 2; frequency_hz = @($bins.Centers); sessions = $sessions }
$json = $result | ConvertTo-Json -Depth 12 -Compress
[System.IO.File]::WriteAllText([System.IO.Path]::GetFullPath($OutputPath), $json + "`n", [System.Text.UTF8Encoding]::new($false))
