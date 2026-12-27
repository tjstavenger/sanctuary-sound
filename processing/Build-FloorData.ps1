param([string]$InputPath = (Join-Path $PSScriptRoot '../data/processed/measurements.json'),
      [string]$OutputPath = (Join-Path $PSScriptRoot '../webapp/floor-data.json'))
$ErrorActionPreference = 'Stop'
$data = Get-Content -Raw -Encoding UTF8 $InputPath | ConvertFrom-Json
if ($data.schema_version -ne 1) { throw 'Unsupported schema.' }
$frequencies = @(500, 1000, 2000, 4000, 8000)
$indices = @{}
foreach ($hz in $frequencies) {
    $best = 0
    for ($i = 1; $i -lt $data.frequency_hz.Count; $i++) {
        if ([math]::Abs($data.frequency_hz[$i] - $hz) -lt [math]::Abs($data.frequency_hz[$best] - $hz)) { $best = $i }
    }
    $indices[$hz] = $best
}
$records = @(foreach ($m in $data.measurements) {
    $spl = [ordered]@{}
    foreach ($hz in $frequencies) {
        $spl["$hz"] = [math]::Round(([double]$m.spl_db[$indices[$hz]] - [double]$data.session_reference_db.($m.session)), 3)
    }
    $bands = @(foreach ($row in $m.rew_metrics) {
        if ($null -eq $row.band_hz -or $row.band_hz -notin $frequencies) { continue }
        [pscustomobject]@{
            hz = $row.band_hz
            c50_db = $row.c50_db
            c80_db = $row.c80_db
            t20_s = if ($null -ne $row.t20_s -and $row.t20_s -gt 0 -and $null -ne $row.t20_r -and [math]::Abs($row.t20_r) -ge 0.95) { $row.t20_s } else { $null }
        }
    })
    [pscustomobject]@{ id=$m.id; name=$m.original_name; session=$m.session; speaker=$m.speaker; number=$m.number; spl=$spl; bands=$bands }
})
if ($records.Count -ne 40) { throw 'Expected 40 numbered measurements.' }
$result = [ordered]@{ schema_version=1; frequencies_hz=$frequencies; spl_sample_hz=@(foreach ($hz in $frequencies) { $data.frequency_hz[$indices[$hz]] }); records=$records }
[IO.File]::WriteAllText([IO.Path]::GetFullPath($OutputPath), ($result | ConvertTo-Json -Depth 10 -Compress) + "`n", [Text.UTF8Encoding]::new($false))
