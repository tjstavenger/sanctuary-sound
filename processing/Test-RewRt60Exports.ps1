param([string]$ExportDirectory = (Join-Path $PSScriptRoot '../source-data/rew/exports/rt60'))

$ErrorActionPreference = 'Stop'
$culture = [Globalization.CultureInfo]::InvariantCulture
$expected = @()
foreach ($number in 1..10) {
    foreach ($side in @('L', 'R')) {
        $expected += "$number $side Jan 3"
    }
}
foreach ($number in 1..10) {
    foreach ($speaker in @('L', 'R', 'L+R')) {
        $expected += "$speaker $number Dec 29"
    }
}
$results = foreach ($file in Get-ChildItem -LiteralPath $ExportDirectory -Recurse -Filter '*.txt' | Sort-Object FullName) {
    $lines = Get-Content -LiteralPath $file.FullName
    $name = ($lines | Where-Object { $_ -match '^Measurement: ' } | Select-Object -First 1) -replace '^Measurement: ', ''
    if (!$name -or $file.BaseName -ne "RT60_$name") { throw "Name mismatch in $($file.Name)" }
    $header = $lines | Where-Object { $_ -like 'Format is freq*' } | Select-Object -First 1
    if ($header -notmatch 'C50 \(dB\), C80 \(dB\), D50 \(%\)') { throw "Missing metric header in $($file.Name)" }
    $bands = @()
    $zeroModel = 0
    foreach ($line in $lines | Where-Object { $_ -match '^(\d+|full) 1/' }) {
        $parts = $line.Trim() -split '\s+'
        if ($parts.Count -ne 18 -or $parts[1] -ne '1/3' -or $parts[13] -ne 'Forward') {
            throw "Unexpected row format in $($file.Name)"
        }
        foreach ($index in @(2,3,4,5,6,7,8,9,10,11,12,14,15,16,17)) {
            $value = [double]::Parse($parts[$index], $culture)
            if ([double]::IsNaN($value) -or [double]::IsInfinity($value)) { throw "Nonfinite value in $($file.Name)" }
        }
        if ([double]::Parse($parts[12], $culture) -eq 0) { $zeroModel++ }
        $bands += $parts[0]
    }
    if ($bands.Count -ne 24 -or @($bands | Select-Object -Unique).Count -ne 24 -or $bands[-1] -ne 'full') {
        throw "Unexpected band count in $($file.Name)"
    }
    [pscustomobject]@{ Name = $name; Bands = $bands.Count; ZeroModelRows = $zeroModel }
}
$actual = @($results | ForEach-Object Name)
if ($actual.Count -ne $expected.Count -or @(Compare-Object $expected $actual).Count -ne 0) {
    throw 'RT60 names differ from the expected measurement inventory'
}
$results | Group-Object Bands, ZeroModelRows | Select-Object Name, Count
Write-Output "Validated $($actual.Count) retained RT60 text exports."
