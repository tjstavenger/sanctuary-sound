param([int]$Port = 8000)

$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd('\', '/')
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$types = @{
    '.html' = 'text/html; charset=utf-8'
    '.css' = 'text/css; charset=utf-8'
    '.js' = 'text/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.csv' = 'text/csv; charset=utf-8'
    '.md' = 'text/plain; charset=utf-8'
}
try {
    $listener.Start()
    Write-Host "Open http://localhost:$Port/sanctuary-sound/webapp/ (Ctrl+C to stop)"
    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 3000
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $request = $reader.ReadLine() -split ' '
            if ($request.Length -lt 2) { continue }
            while (($line = $reader.ReadLine()) -ne '' -and $null -ne $line) { }
            $method = $request[0]
            $path = [uri]::UnescapeDataString(($request[1] -split '\?')[0])
            $prefix = '/sanctuary-sound/'
            $status = '200 OK'
            $type = 'text/plain; charset=utf-8'
            $bytes = [byte[]]@()
            if ($path -eq '/') {
                $status = '302 Found'
            } elseif ($method -notin @('GET', 'HEAD')) {
                $status = '405 Method Not Allowed'
            } elseif (-not $path.StartsWith($prefix, [StringComparison]::Ordinal)) {
                $status = '404 Not Found'
            } else {
                $relative = $path.Substring($prefix.Length).Replace('/', [System.IO.Path]::DirectorySeparatorChar)
                if ($relative.EndsWith([string][System.IO.Path]::DirectorySeparatorChar)) { $relative += 'index.html' }
                $file = [System.IO.Path]::GetFullPath((Join-Path $root $relative))
                if (-not $file.StartsWith($root + [System.IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase) -or
                    -not [System.IO.File]::Exists($file)) {
                    $status = '404 Not Found'
                } else {
                    $extension = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
                    $type = if ($types.ContainsKey($extension)) { $types[$extension] } else { 'application/octet-stream' }
                    $bytes = [System.IO.File]::ReadAllBytes($file)
                }
            }
            $location = if ($status -eq '302 Found') { "Location: ${prefix}webapp/`r`n" } else { '' }
            $header = "HTTP/1.1 $status`r`nContent-Type: $type`r`nContent-Length: $($bytes.Length)`r`n${location}Connection: close`r`n`r`n"
            $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
            $stream.Write($headerBytes, 0, $headerBytes.Length)
            if ($method -eq 'GET') { $stream.Write($bytes, 0, $bytes.Length) }
        } catch {
            Write-Warning $_
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
