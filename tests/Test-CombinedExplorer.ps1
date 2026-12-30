$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$temp = Join-Path ([IO.Path]::GetTempPath()) ('sanctuary-explorer-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $temp | Out-Null
try {
    $builder = Join-Path $root 'processing/Build-CombinedExplorer.ps1'
    $output = Join-Path $temp 'public.json'
    & $builder -OutputPath $output
    if ((Get-FileHash $output).Hash -ne (Get-FileHash (Join-Path $root 'webapp/combined-data.json')).Hash) {
        throw 'Public projection is not reproducible.'
    }
    $currentProjection = Get-Content -Raw $output | ConvertFrom-Json
    if (@($currentProjection.pairs | Where-Object { $_.session -eq 'old' -and $_.source -eq 'predicted' }).Count -ne 10 -or
        @($currentProjection.pairs | Where-Object { $_.session -eq 'new' -and $_.source -eq 'measured' }).Count -ne 10) {
        throw 'Public projection must keep Old predictions and New measurements distinct.'
    }
    $derived = Get-Content -Raw (Join-Path $root 'data/derived/combined-stage-2.json') | ConvertFrom-Json
    if (@($derived.pairs).Count -ne 10 -or @($derived.pairs | Where-Object session -ne 'old').Count) {
        throw 'Historical derived data must contain only Old predictions.'
    }
    $report = Get-Content -Raw (Join-Path $root 'data/validation/combined-stage-1.json') | ConvertFrom-Json
    # Synthetic evidence tests the gate without changing the real report.
    foreach ($pair in $derived.pairs) { $pair.public_prediction_allowed = $false }
    $derived.pairs[0].timing_status = 'pass'
    $derived.pairs[0].public_prediction_allowed = $true
    $report.pairs[0].status = 'pass'
    $report.pairs[0].physical_reference = 'confirmed'
    $report.pairs[0].usable_range_hz = @(500, 2000)
    $dp = Join-Path $temp 'derived.json'
    $vp = Join-Path $temp 'validation.json'
    [IO.File]::WriteAllText($dp, ($derived | ConvertTo-Json -Depth 12 -Compress))
    [IO.File]::WriteAllText($vp, ($report | ConvertTo-Json -Depth 12 -Compress))
    & $builder -DerivedPath $dp -ValidationPath $vp -OutputPath $output
    $public = Get-Content -Raw $output | ConvertFrom-Json
    if (@($public.pairs | Where-Object session -eq 'old').Count -ne 1 -or @($public.pairs | Where-Object { $_.session -eq 'new' -and $_.source -eq 'measured' }).Count -ne 10) { throw 'Expected one synthetic Old approval and ten measured New pairs.' }
    $values = ($public.pairs | Where-Object session -eq 'old').values
    if ($null -ne $values[0] -or $null -ne $values[179] -or $null -eq $values[90]) { throw 'Range mask failed.' }
    $report.pairs[0].physical_reference = 'unconfirmed'
    [IO.File]::WriteAllText($vp, ($report | ConvertTo-Json -Depth 12 -Compress))
    & $builder -DerivedPath $dp -ValidationPath $vp -OutputPath $output
    if (@((Get-Content -Raw $output | ConvertFrom-Json).pairs | Where-Object session -eq 'old').Count -ne 0) { throw 'Unconfirmed pair leaked.' }
} finally {
    Remove-Item -LiteralPath $temp -Recurse -Force
}
Write-Output 'Combined explorer projection checks passed.'
