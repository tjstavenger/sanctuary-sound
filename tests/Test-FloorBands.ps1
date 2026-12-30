$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path @((Join-Path $root 'processing/CombinedDerived.cs'), (Join-Path $root 'processing/ComparisonBins.cs'), (Join-Path $root 'processing/FloorBands.cs'), (Join-Path $root 'processing/LogFrequencyAveraging.cs'))
function Near([double]$Actual, [double]$Expected) {
    if ([math]::Abs($Actual - $Expected) -gt 1e-9) { throw "Expected $Expected, got $Actual" }
}
$axis = [double[]]@(100, 200, 800)
$constant = [double[]]@(70, 70, 70)
# Even an extreme sample below the microphone cutoff must not affect coverage.
Near ([FloorBands]::Mean([double[]]@(100,200,400),[double[]]@(120,70,70),150,400,60)) 10
Near ([FloorBands]::Mean([double[]]@(100,200,400),[double[]]@([double]::NaN,70,70),150,400,60)) 10
Near ([FloorBands]::Mean($axis,$constant,100,800,60)) 10
# Midpoints are sqrt(100*200) and sqrt(200*800); clip to the requested band.
$db = [double[]]@(60, 70, 80)
$low = 125.0; $high = 500.0
$a = [math]::Sqrt(100*200); $b = [math]::Sqrt(200*800)
$expected = 10*[math]::Log10(([math]::Log($b/150)*10 + [math]::Log($high/$b)*100) / [math]::Log($high/150))
Near ([FloorBands]::Mean($axis,$db,$low,$high,60)) $expected
Near ([FloorBands]::Mean($axis,$db,$low,$high,0) - 60) $expected
Near ([LogFrequencyAveraging]::Mean($axis,$db,$low,$high,60,0)) (10*[math]::Log10(([math]::Log($a/$low)*1 + [math]::Log($b/$a)*10 + [math]::Log($high/$b)*100) / [math]::Log($high/$low)))
if ($null -ne [FloorBands]::Mean($axis,[double[]]@(60,[double]::NaN,80),100,800,0)) { throw 'Missing sample accepted.' }
if ($null -ne [FloorBands]::Mean($axis,[double[]]@([double]::NegativeInfinity,[double]::NegativeInfinity,[double]::NegativeInfinity),100,800,0)) { throw 'All-zero band accepted.' }
Near ([FloorBands]::Mean([double[]]@(100,400),[double[]]@(0,[double]::NegativeInfinity),100,400,0)) (10*[math]::Log10([math]::Log(200/150)/[math]::Log(400/150)))
Near ([FloorBands]::Mean($axis,$db,100,200,60)) ([FloorBands]::Mean($axis,$db,100,200,0)-60)
if ($null -ne [FloorBands]::Mean($axis,$db,900,1000,0)) { throw 'Out-of-range band accepted.' }
$sourcePath = Join-Path $root 'source-data/rew/exports/spl/new-speakers-2026-12-29/L+R 5 Dec 29.txt'
$rows = @(Get-Content -LiteralPath $sourcePath | ForEach-Object {
    if ($_ -match '^\s*([0-9]+(?:\.[0-9]+)?)\s+([-+]?[0-9]+(?:\.[0-9]+)?)') {
        [pscustomobject]@{ hz=[double]$Matches[1]; db=[double]$Matches[2] }
    }
})
$processed = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'data/processed/measurements.json') | ConvertFrom-Json
$lo = 1000 / [math]::Pow(2,1.0/12); $hi = 1000 * [math]::Pow(2,1.0/12)
$power = 0.0; $width = 0.0
for ($i=0; $i -lt $rows.Count; $i++) {
    $left = if ($i -eq 0) { $rows[$i].hz } else { [math]::Sqrt($rows[$i-1].hz * $rows[$i].hz) }
    $right = if ($i -eq $rows.Count-1) { $rows[$i].hz } else { [math]::Sqrt($rows[$i].hz * $rows[$i+1].hz) }
    $left = [math]::Max($left,[math]::Max($lo,150))
    $right = [math]::Min($right,$hi)
    if ($right -le $left) { continue }
    $weight = [math]::Log($right/$left)
    $power += $weight * [math]::Pow(10,($rows[$i].db-$processed.session_reference_db.new)/10)
    $width += $weight
}
$expectedExportMean = 10 * [math]::Log10($power/$width)
$builtBands = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'webapp/floor-bands.json') | ConvertFrom-Json
$builtValue = ($builtBands.records | Where-Object { $_.session -eq 'new' -and $_.speaker -eq 'LR' -and $_.number -eq 5 }).smoothed.'1000'
Near $builtValue $expectedExportMean
$temp = Join-Path ([IO.Path]::GetTempPath()) ('floor-bands-' + [guid]::NewGuid().ToString('N') + '.json')
try {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'processing/Build-FloorBands.ps1') -OutputPath $temp
    if ($LASTEXITCODE -ne 0) { throw 'Approved band build failed.' }
    if ((Get-FileHash $temp).Hash -ne (Get-FileHash (Join-Path $root 'webapp/floor-bands.json')).Hash) { throw 'Band build differs.' }
    [FloorBands]::Build((Join-Path $root 'data/processed/measurements.json'),$temp,[string[]]@())
    $unapproved = Get-Content -Raw $temp | ConvertFrom-Json
    if (@($unapproved.records | Where-Object { $_.session -eq 'old' -and $_.speaker -eq 'LR' -and $null -ne $_.values.full }).Count -ne 0) { throw 'Unapproved prediction exposed.' }
    if (@($unapproved.records | Where-Object { $_.session -eq 'new' -and $_.speaker -eq 'LR' -and $null -ne $_.values.full }).Count -ne 10) { throw 'Measured L+R missing.' }
    # Exercise the calculation with an explicitly synthetic approval.
    [FloorBands]::Build((Join-Path $root 'data/processed/measurements.json'),$temp,[string[]]@('old-1:50:20000'))
    $data = Get-Content -Raw $temp | ConvertFrom-Json
    $approved = $data.records | Where-Object { $_.session -eq 'old' -and $_.number -eq 1 -and $_.speaker -eq 'LR' }
    if ($null -eq $approved.values.full -or $null -eq $approved.values.bass) { throw 'Approved band missing.' }
    if ($null -eq $approved.values.speech) { throw 'Approved speech band missing.' }
    if ($null -eq $approved.smoothed.'1000') { throw 'Approved smoothed value missing.' }
    $other = $data.records | Where-Object { $_.session -eq 'new' -and $_.number -eq 1 -and $_.speaker -eq 'LR' }
    if ($null -eq $other.values.full) { throw 'Measured L+R missing.' }
    [FloorBands]::Build((Join-Path $root 'data/processed/measurements.json'),$temp,[string[]]@('old-1:250:2000'))
    $data = Get-Content -Raw $temp | ConvertFrom-Json
    $approved = $data.records | Where-Object { $_.session -eq 'old' -and $_.number -eq 1 -and $_.speaker -eq 'LR' }
    if ($null -eq $approved.values.mid -or $null -ne $approved.values.full -or $null -ne $approved.values.bass) { throw 'Range gate failed.' }
    if ($null -ne $approved.values.speech) { throw 'Partial speech band approval accepted.' }
    [FloorBands]::Build((Join-Path $root 'data/processed/measurements.json'),$temp,[string[]]@('old-1:1000:1060'))
    $data = Get-Content -Raw $temp | ConvertFrom-Json
    $approved = $data.records | Where-Object { $_.session -eq 'old' -and $_.number -eq 1 -and $_.speaker -eq 'LR' }
    if ($null -ne $approved.smoothed.'1000') { throw 'Partial smoothing band approval accepted.' }
} finally { if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp } }
Write-Output 'Floor band calculation checks passed.'
