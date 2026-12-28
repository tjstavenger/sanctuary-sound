param([int]$Port = 18765)
$ErrorActionPreference = 'Stop'
$server = Join-Path $PSScriptRoot '../processing/Serve-Comparison.ps1'
$process = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$server`"", '-Port', $Port) -WindowStyle Hidden -PassThru
try {
    $ready = $false
    for ($i = 0; $i -lt 30 -and -not $ready; $i++) {
        Start-Sleep -Milliseconds 200
        $client = [System.Net.Sockets.TcpClient]::new()
        try { $client.Connect('127.0.0.1', $Port); $ready = $true } catch { } finally { $client.Close() }
    }
    if (-not $ready) { throw 'Local server did not start.' }
    $base = [uri]"http://127.0.0.1:$Port/sanctuary-sound/webapp/"
    $paths = @('', 'styles.css', 'comparison.js', 'hover.js', 'comparison-data.json', 'combined.js', 'combined-data.json',
        'floor.js', 'interpolation.js', 'floor-locations.json', 'floor-data.json', 'floor-bands.json',
        '../docs/COMPARISON_WEBSITE.md', '../docs/DATA_FORMAT.md',
        '../data/processed/measurements.json', '../data/processed/measurements.csv', '../data/processed/decay-bands.csv')
    foreach ($path in $paths) {
        $uri = [uri]::new($base, $path)
        $client = [System.Net.Sockets.TcpClient]::new()
        try {
            $client.ReceiveTimeout = 10000
            $client.Connect('127.0.0.1', $Port)
            $stream = $client.GetStream()
            $request = [System.Text.Encoding]::ASCII.GetBytes("HEAD $($uri.AbsolutePath) HTTP/1.1`r`nHost: localhost`r`nConnection: close`r`n`r`n")
            $stream.Write($request, 0, $request.Length)
            $reader = [System.IO.StreamReader]::new($stream)
            $status = $reader.ReadLine()
            if ($status -ne 'HTTP/1.1 200 OK') { throw "$uri returned $status" }
        } finally { $client.Close() }
    }
    Write-Host 'Local subdirectory and download checks passed.'
} finally {
    if (-not $process.HasExited) { Stop-Process -Id $process.Id }
}
