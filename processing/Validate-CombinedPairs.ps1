param([string]$OutputPath = (Join-Path $PSScriptRoot '../data/validation/combined-stage-1.json'))
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$review = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $root 'data/validation/combined-review.json') | ConvertFrom-Json
if ($review.schema_version -ne 1) { throw 'Unsupported review format' }
Add-Type -Path (Join-Path $PSScriptRoot 'CombinedValidation.cs')
$rows = Import-Csv (Join-Path $root 'data/processed/measurements.csv')
$pairs = @()
$method = $review.method_review
if (!$method.authorization -or $method.physical_reference -ne 'confirmed' -or
    (@($method.reference_pairs) -join ',') -ne 'old-L-1/R-1') {
    throw 'Method approval requires the reviewed Old reference pair.'
}
$methodRange = @($method.usable_range_hz)
if ($methodRange.Count -ne 2 -or $methodRange[0] -lt 50.170898 -or
    $methodRange[1] -gt 19999.877930 -or $methodRange[1] -le $methodRange[0]) {
    throw 'Invalid method range.'
}

foreach ($number in 1..10) {
    $sides = @{}
    foreach ($side in @('L','R')) {
        $matches = @($rows | Where-Object { $_.session -eq 'old' -and $_.speaker -eq $side -and [int]$_.number -eq $number })
        if ($matches.Count -ne 1) { throw "Expected one old $side $number" }
        $row = $matches[0]
        $expected = "$number $side Jan 3"
        if ($row.original_name -cne $expected -or $row.id -ne "old-$side-$number") { throw 'Unexpected Old identity' }
        $header = @(Get-Content -LiteralPath (Join-Path $root $row.spl_export) -TotalCount 13)
        if ($header -notcontains "* Measurement: $expected") { throw 'Header name mismatch' }
        $note = ($header | Where-Object { $_ -like '* Note:*' }) -join ''
        $delay = $null
        if ($note -match 'Delay (-?[\d.]+) ms') { $delay = [double]::Parse($Matches[1], [Globalization.CultureInfo]::InvariantCulture) }
        $reference = if ($note -match 'relative to (.+)$') { $Matches[1] } else { 'unavailable' }
        $sides[$side] = [ordered]@{
            id=$row.id; name=$row.original_name; export=$row.spl_export
            source=($header | Where-Object { $_ -like '* Source:*' }) -join ''
            format=($header | Where-Object { $_ -like '* Format:*' }) -join ''
            estimated_ir_delay_ms=$delay; reference=$reference
            gain_polarity_ir_shift_windows='not established by SPL export'
        }
    }

    $pair = [ordered]@{
        session='old'; location_id=$number; L=$sides.L; R=$sides.R
        numerical_status='not compared'; physical_reference='unconfirmed'
        status='fail'; usable_range_hz=$null
    }
    if ($number -eq 1) {
        $sumPath = 'source-data/rew/exports/combined-validation/old-pair-1-sum.txt'
        $header = @(Get-Content -LiteralPath (Join-Path $root $sumPath) -TotalCount 13)
        $expectedNote = "A = $($pair.L.name) B = $($pair.R.name)"
        if (!(($header -join "`n").Contains($expectedNote)) -or $header -notcontains '* Smoothing: None') {
            throw 'Unexpected Old REW sum header'
        }
        $result = [CombinedValidation]::Compare((Join-Path $root $pair.L.export), (Join-Path $root $pair.R.export), (Join-Path $root $sumPath))
        $pair.numerical_status = if ($result.non_null -gt 0 -and $result.within_0_5_db / $result.non_null -ge 0.95) { 'percentage target met; flags require review' } else { 'target failed' }
        $pair['rew_sum'] = $sumPath
        $pair['comparison'] = $result
        $decision = @($review.pairs | Where-Object { $_.session -eq 'old' -and $_.location_id -eq 1 })
        if ($decision.Count -ne 1) { throw 'Expected one reviewed Old reference pair' }
        $decision = $decision[0]
        if ($decision.left_id -ne $pair.L.id -or $decision.right_id -ne $pair.R.id) { throw 'Review identity mismatch' }
        $paths = @($pair.L.export, $pair.R.export, $sumPath)
        if (@($decision.sha256).Count -ne 3) { throw 'Review requires three source hashes' }
        for ($i = 0; $i -lt 3; $i++) {
            if ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $root $paths[$i])).Hash -ne $decision.sha256[$i]) {
                throw 'Reviewed source changed; review again'
            }
        }
        $range = @($decision.usable_range_hz)
        if ($decision.physical_reference -ne 'confirmed' -or $range.Count -ne 2 -or
            $range[0] -lt 50.170898 -or $range[1] -gt 19999.877930 -or $range[1] -le $range[0] -or
            !$decision.rationale -or $null -eq $decision.accepted_max_db_error -or
            $null -eq $decision.accepted_max_normalized_error) { throw 'Incomplete review decision' }
        if ($pair.numerical_status -notlike 'percentage target met*' -or
            $result.max_db_error -gt ($decision.accepted_max_db_error + 1e-9) -or
            $result.max_normalized_error -gt ($decision.accepted_max_normalized_error + 1e-9)) {
            throw "Comparison exceeds reviewed evidence: $($result.max_db_error), $($result.max_normalized_error)"
        }
        $pair.physical_reference = 'confirmed'
        $pair.usable_range_hz = $range
        $pair.status = 'pass'
        $pair.numerical_status = 'percentage target met; localized peaks accepted by operator'
        $pair['review_rationale'] = $decision.rationale
        $pair['review_basis'] = 'Direct REW sum comparison'
    } else {
        $decision = @($method.modeled_pairs | Where-Object { $_.session -eq 'old' -and $_.location_id -eq $number })
        if ($decision.Count -ne 1) { throw "Missing modeled-pair review for Old location $number" }
        $decision = $decision[0]
        if ($decision.left_id -ne $pair.L.id -or $decision.right_id -ne $pair.R.id -or
            @($decision.sha256).Count -ne 2) { throw 'Modeled pair identity mismatch' }
        $paths = @($pair.L.export, $pair.R.export)
        for ($i = 0; $i -lt 2; $i++) {
            if ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $root $paths[$i])).Hash -ne $decision.sha256[$i]) {
                throw 'Modeled source changed; review again'
            }
        }
        [CombinedValidation]::CheckGrid((Join-Path $root $pairs[0].L.export), (Join-Path $root $paths[0]), (Join-Path $root $paths[1]))
        $pair.physical_reference = 'confirmed'
        $pair.usable_range_hz = $methodRange
        $pair.status = 'pass'
        $pair.numerical_status = 'Method checked on representative pair; individual REW sum not compared'
        $pair['review_basis'] = 'Method validated on representative pair'
    }
    $pairs += $pair
}

if (@($review.pairs).Count -ne 1 -or
    @($review.pairs | Where-Object { $_.session -ne 'old' }).Count -or
    @($method.modeled_pairs | Where-Object { $_.session -ne 'old' }).Count -or
    @($method.modeled_pairs).Count -ne 9) {
    throw 'Validation review must contain only the ten retained Old pairs.'
}
$report = [ordered]@{
    schema_version=1
    assumptions=@('Operator confirmed shared timing geometry, same microphone placement within each Old-speaker pair, consistent gain and polarity, and no independent impulse alignment.', 'Old location 1 was compared directly with REW. Other Old pairs use the validated method with operator authorization.', 'Floor placement is unconfirmed; old/new physical matching is not established.')
    rules=@{ near_null='predicted magnitude below 0.1 times sum of input magnitudes'; db_tolerance=0.5; required_fraction=0.95; diagnostic_error=0.03; diagnostic_denominator='sum of input magnitudes' }
    pairs=$pairs
}
$parent = Split-Path -Parent $OutputPath
if (!(Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Path $parent | Out-Null }
$report | ConvertTo-Json -Depth 12 | Set-Content -Encoding UTF8 -LiteralPath $OutputPath
Write-Output "Audited $($pairs.Count) retained Old-speaker pairs; wrote $OutputPath"
