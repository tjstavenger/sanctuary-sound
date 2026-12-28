param(
    [string]$DerivedPath = (Join-Path $PSScriptRoot '../data/derived/combined-stage-2.json'),
    [string]$ValidationPath = (Join-Path $PSScriptRoot '../data/validation/combined-stage-1.json'),
    [string]$OutputPath = (Join-Path $PSScriptRoot '../webapp/combined-data.json')
)
$ErrorActionPreference = 'Stop'
$derived = Get-Content -Raw -Encoding UTF8 -LiteralPath $DerivedPath | ConvertFrom-Json
$validation = Get-Content -Raw -Encoding UTF8 -LiteralPath $ValidationPath | ConvertFrom-Json
if ($derived.schema_version -ne 1 -or $derived.frequency_hz.Count -ne 180) { throw 'Unsupported derived data.' }
$axis = @($derived.frequency_hz)
$ratio = $axis[1] / $axis[0]
$pairs = @(foreach ($pair in $derived.pairs) {
    $evidence = @($validation.pairs | Where-Object { $_.session -eq $pair.session -and $_.location_id -eq $pair.location_id })
    if ($evidence.Count -ne 1) { throw 'Missing or duplicate validation pair.' }
    $e = $evidence[0]
    if (!$pair.public_prediction_allowed -or $pair.timing_status -ne 'pass' -or $e.status -ne 'pass' -or $e.physical_reference -ne 'confirmed') { continue }
    if ($pair.left_id -ne $e.L.id -or $pair.right_id -ne $e.R.id -or $pair.left_id -ne "$($pair.session)-L-$($pair.location_id)" -or $pair.right_id -ne "$($pair.session)-R-$($pair.location_id)") { throw 'Pair identity mismatch.' }
    $range = @($e.usable_range_hz)
    if ($range.Count -ne 2 -or $null -eq $range[0] -or $null -eq $range[1] -or $range[0] -le 0 -or $range[1] -le $range[0]) { throw 'Passed pair needs an approved frequency range.' }
    if ($pair.predicted_sum_relative_db.Count -ne $axis.Count) { throw 'Invalid prediction grid.' }
    $values = @(for ($i = 0; $i -lt $axis.Count; $i++) {
        # Require the entire display interval to be inside the approved range.
        if ($axis[$i] / [math]::Sqrt($ratio) -ge $range[0] -and $axis[$i] * [math]::Sqrt($ratio) -le $range[1]) {
            $pair.predicted_sum_relative_db[$i]
        } else { $null }
    })
    [ordered]@{ session = $pair.session; location_id = $pair.location_id; usable_range_hz = $range; values = $values }
})
$result = [ordered]@{ schema_version = 1; frequency_hz = $axis; pairs = $pairs }
$json = $result | ConvertTo-Json -Depth 8 -Compress
[IO.File]::WriteAllText([IO.Path]::GetFullPath($OutputPath), $json + "`n", [Text.UTF8Encoding]::new($false))
Write-Output "Wrote $OutputPath with $($pairs.Count) approved pairs."
