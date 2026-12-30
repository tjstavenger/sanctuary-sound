param([string]$InputPath = (Join-Path $PSScriptRoot '../data/processed/measurements.json'),
      [string]$OutputPath = (Join-Path $PSScriptRoot '../webapp/floor-data.json'))
$ErrorActionPreference = 'Stop'
$data = Get-Content -Raw -Encoding UTF8 $InputPath | ConvertFrom-Json
if ($data.schema_version -ne 1) { throw 'Unsupported schema.' }
$frequencies = @(500, 1000, 2000, 4000, 8000)
$records = @(foreach ($m in $data.measurements) {
    $bands = @(foreach ($row in $m.rew_metrics) {
        if ($null -eq $row.band_hz -or $row.band_hz -notin $frequencies) { continue }
        [pscustomobject]@{
            hz = $row.band_hz
            c50_db = $row.c50_db
            c80_db = $row.c80_db
            t20_s = if ($null -ne $row.t20_s -and $row.t20_s -gt 0 -and $null -ne $row.t20_r -and [math]::Abs($row.t20_r) -ge 0.95) { $row.t20_s } else { $null }
        }
    })
    [pscustomobject]@{ id=$m.id; name=$m.original_name; session=$m.session; speaker=$m.speaker; number=$m.number; bands=$bands }
})
if ($records.Count -ne 50) { throw 'Expected 50 numbered measurements.' }
$result = [ordered]@{ schema_version=1; records=$records }
[IO.File]::WriteAllText([IO.Path]::GetFullPath($OutputPath), ($result | ConvertTo-Json -Depth 10 -Compress) + "`n", [Text.UTF8Encoding]::new($false))
