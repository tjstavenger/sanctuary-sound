param([string]$DataDirectory = (Join-Path $PSScriptRoot '../data/processed'))

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if ($PSVersionTable.PSEdition -eq 'Desktop') {
    Add-Type -Path (Join-Path $PSScriptRoot 'ProcessedDataChecks.cs') -ReferencedAssemblies 'System.Runtime.Serialization', 'System.Xml', 'System.Core'
} else {
    Add-Type -Path (Join-Path $PSScriptRoot 'ProcessedDataChecks.cs')
}
[ProcessedDataChecks]::Run($root, (Resolve-Path -LiteralPath $DataDirectory).Path)
