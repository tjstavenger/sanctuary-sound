$ErrorActionPreference = 'Stop'
$plan = Get-Content -Raw -Encoding UTF8 webapp/floor-locations.json | ConvertFrom-Json
$data = Get-Content -Raw -Encoding UTF8 webapp/floor-data.json | ConvertFrom-Json
if ($plan.placement_status -ne 'confirmed' -or $plan.physical_mapping.status -ne 'confirmed' -or
    [string]::IsNullOrWhiteSpace($plan.physical_mapping.evidence) -or
    $plan.points.Count -ne 10 -or $plan.physical_mapping.matches.Count -ne 10 -or $data.records.Count -ne 50) { throw 'Invalid floor data.' }
if ($data.PSObject.Properties.Name -contains 'frequencies_hz' -or
    $data.PSObject.Properties.Name -contains 'spl_sample_hz') { throw 'Stale single-sample SPL data remains.' }
$numbers = @($plan.points | ForEach-Object { $_.number } | Sort-Object -Unique)
foreach ($key in @('point', 'old_number', 'new_number')) {
    $mapped = @($plan.physical_mapping.matches | ForEach-Object { $_.$key } | Sort-Object -Unique)
    if ($mapped.Count -ne $numbers.Count -or (Compare-Object $numbers $mapped)) { throw "Invalid mapping column: $key" }
}
foreach ($point in $plan.points) {
    if ($point.x -lt 0 -or $point.x -gt $plan.width -or $point.y -lt 0 -or $point.y -gt $plan.height) { throw 'Point outside plan.' }
    foreach ($session in @('old','new')) {
        foreach ($speaker in $(if ($session -eq 'new') { @('L','R','LR') } else { @('L','R') })) {
            $matches = @($data.records | Where-Object { $_.number -eq $point.number -and $_.session -eq $session -and $_.speaker -eq $speaker })
            if ($matches.Count -ne 1 -or $matches[0].id -ne "$session-$speaker-$($point.number)") { throw 'Missing or duplicate measurement.' }
            if ($matches[0].PSObject.Properties.Name -contains 'spl') { throw 'Stale single-sample SPL value remains.' }
            if ($matches[0].bands.Count -eq 0) { throw 'Missing REW metric bands.' }
        }
    }
}
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$temp = Join-Path ([IO.Path]::GetTempPath()) ('floor-data-' + [guid]::NewGuid().ToString('N') + '.json')
try {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $root 'processing/Build-FloorData.ps1') -OutputPath $temp
    if ($LASTEXITCODE -ne 0 -or (Get-FileHash $temp).Hash -ne (Get-FileHash (Join-Path $root 'webapp/floor-data.json')).Hash) {
        throw 'Floor data rebuild differs.'
    }
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Force }
}
Write-Host 'Floor data checks passed.'
