$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot '../data/processed/measurements.json') | ConvertFrom-Json
$chart = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot '../webapp/comparison-data.json') | ConvertFrom-Json
Add-Type -Path @((Join-Path $PSScriptRoot '../processing/ComparisonBins.cs'), (Join-Path $PSScriptRoot '../processing/LogFrequencyAveraging.cs'))
$bins = [SanctuaryComparisonBins]::new([double[]]$source.frequency_hz, 180, 150)
if ($chart.schema_version -ne 2 -or $chart.frequency_hz.Count -ne 180) { throw 'Invalid chart schema.' }
if ([math]::Abs($bins.LowHz - 150) -gt 1e-10 -or
    [math]::Abs($chart.frequency_hz[0] - $bins.Centers[0]) -gt 1e-10 -or
    [math]::Abs($chart.frequency_hz[179] - $bins.Centers[179]) -gt 1e-8 -or
    $chart.frequency_hz[0] -le 150 -or
    $chart.frequency_hz[179] -ge $source.frequency_hz[-1]) { throw 'Invalid chart frequency coverage.' }
$low = [double]$bins.LowHz
$high = [double]$source.frequency_hz[-1]
foreach ($session in @('old', 'new')) {
    foreach ($speaker in $(if ($session -eq 'new') { @('L', 'R', 'LR') } else { @('L', 'R') })) {
        $measurements = @($source.measurements | Where-Object { $_.session -eq $session -and $_.speaker -eq $speaker })
        $group = $chart.sessions.$session.$speaker
        if ($measurements.Count -ne 10 -or $group.count -ne 10 -or $group.spl.Count -ne 180 -or
            $group.locations.Count -ne 10) { throw 'Invalid group.' }
        foreach ($measurement in $measurements) {
            $location = @($group.locations | Where-Object { $_.number -eq $measurement.number })
            if ($location.Count -ne 1 -or $location[0].spl.Count -ne 180) { throw 'Invalid location curve.' }
            $expected = $bins.Average([double[]]$measurement.spl_db, [double]$source.session_reference_db.$session)
            for ($bin = 0; $bin -lt 180; $bin++) {
                if ([math]::Abs($location[0].spl[$bin] - $expected[$bin]) -gt 0.00051) {
                    throw "Individual curve mismatch: $session $speaker location $($measurement.number) bin $bin"
                }
            }
        }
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
        for ($bin = 0; $bin -lt 180; $bin++) {
            $sum = 0.0
            foreach ($location in $group.locations) {
                $sum += $location.spl[$bin]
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
$temp = Join-Path ([IO.Path]::GetTempPath()) ('comparison-data-' + [guid]::NewGuid().ToString('N') + '.json')
try {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'processing/Build-ComparisonData.ps1') -OutputPath $temp
    if ($LASTEXITCODE -ne 0 -or (Get-FileHash $temp).Hash -ne (Get-FileHash (Join-Path $root 'webapp/comparison-data.json')).Hash) {
        throw 'Comparison data rebuild differs.'
    }
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Force }
}
Write-Host 'Comparison data checks passed.'
