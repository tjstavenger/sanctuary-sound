param([string]$ExportDirectory = (Join-Path $PSScriptRoot '../source-data/rew/exports/spl'))

$ErrorActionPreference = 'Stop'
$culture = [Globalization.CultureInfo]::InvariantCulture
$results = foreach ($file in Get-ChildItem -LiteralPath $ExportDirectory -Recurse -Filter '*.txt' | Sort-Object FullName) {
    $reader = [IO.File]::OpenText($file.FullName)
    $name = $null
    $columns = $false
    $unsmoothed = $false
    $count = 0
    $previous = 0.0
    $first = 0.0
    $phaseMin = [double]::PositiveInfinity
    $phaseMax = [double]::NegativeInfinity
    try {
        while ($null -ne ($line = $reader.ReadLine())) {
            if ($line -match '^\* Measurement: (.+)$') { $name = $Matches[1]; continue }
            if ($line -eq '* Smoothing: None') { $unsmoothed = $true; continue }
            if ($line -eq '* Freq(Hz) SPL(dB) Phase(degrees)') { $columns = $true; continue }
            if ($line.StartsWith('*') -or [string]::IsNullOrWhiteSpace($line)) { continue }
            if (!$columns) { throw "Data before column header in $($file.Name)" }
            $parts = $line.Trim().Split(' ', [StringSplitOptions]::RemoveEmptyEntries)
            if ($parts.Length -ne 3) { throw "Expected three columns in $($file.Name)" }
            $frequency = [double]::Parse($parts[0], $culture)
            $spl = [double]::Parse($parts[1], $culture)
            $phase = [double]::Parse($parts[2], $culture)
            if ([double]::IsNaN($frequency) -or [double]::IsInfinity($frequency) -or
                [double]::IsNaN($spl) -or [double]::IsInfinity($spl) -or
                [double]::IsNaN($phase) -or [double]::IsInfinity($phase)) {
                throw "Nonfinite data in $($file.Name)"
            }
            if ($frequency -le $previous) { throw "Frequency not increasing in $($file.Name)" }
            if ($count -eq 0) { $first = $frequency }
            $previous = $frequency
            $phaseMin = [Math]::Min($phaseMin, $phase)
            $phaseMax = [Math]::Max($phaseMax, $phase)
            $count++
        }
    } finally { $reader.Dispose() }
    if ($name -ne $file.BaseName -or !$columns -or !$unsmoothed -or $count -eq 0 -or $phaseMin -eq $phaseMax) {
        throw "Missing or inconsistent metadata/data in $($file.Name)"
    }
    [pscustomobject]@{ Name = $name; Rows = $count; FirstHz = $first; LastHz = $previous }
}
if (@($results).Count -eq 0) { throw 'No exports found' }
$expected = @('R Far Field Dec 26')
foreach ($number in 1..10) {
    foreach ($side in @('L', 'R')) {
        $expected += "$number $side Jan 3"
        $expected += "$side $number Dec 26"
    }
}
$actual = @($results | ForEach-Object Name)
if ($actual.Count -ne $expected.Count -or @(Compare-Object $expected $actual).Count -ne 0) {
    throw 'Export names differ from the expected measurement inventory'
}
$results | Group-Object Rows, FirstHz, LastHz | Select-Object Name, Count
Write-Output "Validated $(@($results).Count) text exports."
