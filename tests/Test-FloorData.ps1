$ErrorActionPreference = 'Stop'
$plan = Get-Content -Raw -Encoding UTF8 webapp/floor-locations.json | ConvertFrom-Json
$data = Get-Content -Raw -Encoding UTF8 webapp/floor-data.json | ConvertFrom-Json
if ($plan.placement_status -ne 'confirmed' -or $plan.physical_mapping.status -ne 'confirmed' -or
    [string]::IsNullOrWhiteSpace($plan.physical_mapping.evidence) -or
    $plan.points.Count -ne 10 -or $plan.physical_mapping.matches.Count -ne 10 -or $data.records.Count -ne 50) { throw 'Invalid floor data.' }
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
            foreach ($hz in $data.frequencies_hz) {
                if ($null -eq $matches[0].spl."$hz") { throw 'Missing SPL sample.' }
            }
        }
    }
}
Write-Host 'Floor data checks passed.'
