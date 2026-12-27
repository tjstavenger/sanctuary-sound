param([string]$OutputDirectory = (Join-Path $PSScriptRoot '../data/processed'))

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (!(Test-Path -LiteralPath $OutputDirectory)) {
    New-Item -ItemType Directory -Path $OutputDirectory | Out-Null
}
Add-Type -Path (Join-Path $PSScriptRoot 'RewDataBuilder.cs')
[RewDataBuilder]::Build($root, (Resolve-Path -LiteralPath $OutputDirectory).Path)
