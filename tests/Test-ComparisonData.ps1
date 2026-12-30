$ErrorActionPreference = 'Stop'
$source = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot '../data/processed/measurements.json') | ConvertFrom-Json
$chart = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot '../webapp/comparison-data.json') | ConvertFrom-Json
Add-Type -Path (Join-Path $PSScriptRoot '../processing/ComparisonBins.cs')
$bins = [SanctuaryComparisonBins]::new([double[]]$source.frequency_hz, 180)
if ($chart.schema_version -ne 1 -or $chart.frequency_hz.Count -ne 180) { throw 'Invalid chart schema.' }
$low = [double]$source.frequency_hz[0]
$high = [double]$source.frequency_hz[-1]
foreach ($session in @('old', 'new')) {
    foreach ($speaker in $(if ($session -eq 'new') { @('L', 'R', 'LR') } else { @('L', 'R') })) {
        $measurements = @($source.measurements | Where-Object { $_.session -eq $session -and $_.speaker -eq $speaker })
        $group = $chart.sessions.$session.$speaker
        if ($measurements.Count -ne 10 -or $group.count -ne 10 -or $group.spl.Count -ne 180) { throw 'Invalid group.' }
        $spreads = @(foreach ($measurement in $measurements) {
            $curve = $bins.Average([double[]]$measurement.spl_db, [double]$source.session_reference_db.$session)
            # Independent variance identity, E[x²] - E[x]².
            $sum = 0.0; $sumSquares = 0.0
            foreach ($value in $curve) { $sum += $value; $sumSquares += $value * $value }
            [math]::Sqrt([math]::Max(0.0, $sumSquares / $curve.Length - [math]::Pow($sum / $curve.Length, 2)))
        })
        $stats = $spreads | Measure-Object -Average -Minimum -Maximum
        foreach ($pair in @(@('mean_db', 'Average'), @('min_db', 'Minimum'), @('max_db', 'Maximum'))) {
            if ([math]::Abs($group.sweep_spread.($pair[0]) - $stats.($pair[1])) -gt 0.00051) { throw "Sweep spread mismatch: $session $speaker" }
        }
        foreach ($bin in @(0, 90, 179)) {
            $start = $low * [math]::Pow($high / $low, $bin / 180.0)
            $end = $low * [math]::Pow($high / $low, ($bin + 1) / 180.0)
            $indices = @(for ($i = 0; $i -lt $source.frequency_hz.Count; $i++) {
                $hz = $source.frequency_hz[$i]
                if ($hz -ge $start -and ($hz -lt $end -or ($bin -eq 179 -and $hz -le $high))) { $i }
            })
            $sum = 0.0
            foreach ($measurement in $measurements) {
                $total = 0.0
                foreach ($index in $indices) { $total += $measurement.spl_db[$index] }
                $sum += $total / $indices.Count - $source.session_reference_db.$session
            }
            if ([math]::Abs($group.spl[$bin] - $sum / 10) -gt 0.00051) { throw "SPL mismatch: $session $speaker $bin" }
        }
        foreach ($band in $group.bands) {
            foreach ($metric in @('c50_db', 'c80_db', 't20_s')) {
                $values = @(foreach ($measurement in $measurements) {
                    $row = $measurement.rew_metrics | Where-Object { $_.band_hz -eq $band.hz }
                    if ($null -ne $row.$metric -and ($metric -ne 't20_s' -or ($row.t20_s -gt 0 -and $null -ne $row.t20_r -and [math]::Abs($row.t20_r) -ge 0.95))) {
                        [double]$row.$metric
                    }
                })
                if ($values.Count -ne $band."${metric}_count") { throw 'Metric count mismatch.' }
                if ($values.Count -eq 10) {
                    if ([math]::Abs($band.$metric - ($values | Measure-Object -Average).Average) -gt 0.00051) { throw 'Metric mean mismatch.' }
                } elseif ($null -ne $band.$metric) { throw 'Incomplete band should be unavailable.' }
            }
        }
    }
}
Write-Host 'Comparison data checks passed.'
