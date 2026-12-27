param([string]$SourceDirectory = (Join-Path $PSScriptRoot '../source-data/rew'))

$ErrorActionPreference = 'Stop'
$encoding = [Text.Encoding]::GetEncoding(28591)
foreach ($file in Get-ChildItem -LiteralPath $SourceDirectory -Filter '*.mdat' | Sort-Object Name) {
    $bytes = [IO.File]::ReadAllBytes($file.FullName)
    $header = [BitConverter]::ToString($bytes[0..3])
    if ($header -ne 'AC-ED-00-05') { throw "Unexpected header: $($file.Name)" }
    $text = $encoding.GetString($bytes)
    # Locate candidate Java short-string tokens. This is a name inventory,
    # not a Java serialization parser or proof of measurement payloads.
    $names = foreach ($token in [regex]::Matches($text, 't\x00[\x01-\x60]')) {
        $length = [int][char]$text[$token.Index + 2]
        $start = $token.Index + 3
        if ($start + $length -gt $text.Length) { continue }
        $value = $text.Substring($start, $length)
        if ($value -match '^(?:[LR] (?:[1-9]|10) Dec 26|(?:[1-9]|10) [LR] Jan 3|R Far Field Dec 26)$') {
            $value
        }
    }
    $names = @($names | Select-Object -Unique)
    [pscustomobject]@{
        File = $file.Name
        Bytes = $bytes.Length
        SHA256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
        Header = $header
        CandidateNames = $names
    } | ConvertTo-Json -Depth 4
}
