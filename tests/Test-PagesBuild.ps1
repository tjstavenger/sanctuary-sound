param([string]$ExistingBuildDirectory)

$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$temporary = [IO.Path]::GetFullPath((Join-Path ([IO.Path]::GetTempPath()) ('sanctuary-pages-' + [guid]::NewGuid().ToString('N'))))
$temporaryRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
if (-not $temporary.StartsWith($temporaryRoot, [StringComparison]::OrdinalIgnoreCase)) { throw 'Invalid temporary path.' }

function Test-PublishedLinks([string]$Directory) {
    foreach ($page in @('index.html', 'webapp/index.html')) {
        $html = [IO.File]::ReadAllText((Join-Path $Directory $page))
        $base = [uri]("https://example.invalid/sanctuary-sound/" + $page)
        foreach ($match in [regex]::Matches($html, '(?:href|src)="([^"]+)"')) {
            $link = $match.Groups[1].Value
            if ($link -match '^(#|https?://|mailto:)') { continue }
            $uri = [uri]::new($base, $link)
            $prefix = '/sanctuary-sound/'
            if (-not $uri.AbsolutePath.StartsWith($prefix)) { throw "Link leaves publication: $link" }
            $relative = [uri]::UnescapeDataString($uri.AbsolutePath.Substring($prefix.Length))
            if ($relative.EndsWith('/') -or $relative.Length -eq 0) { $relative += 'index.html' }
            if (-not (Test-Path -LiteralPath (Join-Path $Directory $relative) -PathType Leaf)) { throw "Missing linked file: $link" }
        }
    }
    foreach ($file in @('webapp/comparison-data.json', 'webapp/combined-data.json', 'webapp/combined.js',
        'webapp/floor.js', 'webapp/interpolation.js', 'webapp/floor-data.json', 'webapp/floor-locations.json', 'webapp/floor-bands.json',
        'source-data/rew/old-speakers-2026-01-03.mdat', 'source-data/rew/sanctuary-2026-12-29-raw.mdat',
        'source-data/rew/sanctuary-2026-12-29-lr.mdat')) {
        $published = Join-Path $Directory $file
        if (-not (Test-Path -LiteralPath $published -PathType Leaf)) { throw "Missing $file" }
        if ((Get-FileHash -LiteralPath $published).Hash -ne (Get-FileHash -LiteralPath (Join-Path $root $file)).Hash) { throw "Changed $file" }
    }
}

try {
    if ($ExistingBuildDirectory) {
        Test-PublishedLinks ([IO.Path]::GetFullPath($ExistingBuildDirectory))
    } else {
        $first = Join-Path $temporary 'first'
        $second = Join-Path $temporary 'second'
        & (Join-Path $root 'processing/Build-Pages.ps1') -OutputDirectory $first
        & (Join-Path $root 'processing/Build-Pages.ps1') -OutputDirectory $second
        Test-PublishedLinks $first
        Test-PublishedLinks $second
        $files = @(Get-ChildItem -LiteralPath $first -Recurse -File)
        if ($files.Count -ne @(Get-ChildItem -LiteralPath $second -Recurse -File).Count) { throw 'Build file counts differ.' }
        foreach ($file in $files) {
            $relative = $file.FullName.Substring($first.Length).TrimStart('\', '/')
            if ((Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath (Join-Path $second $relative)).Hash) {
                throw "Builds differ: $relative"
            }
        }
    }
    Write-Host 'Pages build, links and source-file checks passed.'
} finally {
    if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary -Recurse -Force }
}
