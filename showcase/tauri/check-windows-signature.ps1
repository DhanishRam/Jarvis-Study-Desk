# Verify both the shipped binary and its installer against the expected publisher.
param([Parameter(Mandatory)][string]$ReleaseDir)
$ErrorActionPreference = 'Stop'
$cert = $env:JARVIS_WINDOWS_THUMBPRINT
if ($cert -notmatch '^[0-9a-fA-F]{40}$') { throw 'Set the expected certificate thumbprint.' }
$installers = @(Get-ChildItem -Path (Join-Path $ReleaseDir 'bundle/nsis/*-setup.exe'))
if ($installers.Count -ne 1) { throw 'Expected exactly one NSIS installer.' }
foreach ($path in @((Join-Path $ReleaseDir 'jarvis.exe'), $installers[0].FullName)) {
    $signature = Get-AuthenticodeSignature -LiteralPath $path
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Thumbprint -ne $cert -or !$signature.TimeStamperCertificate) {
        throw "Expected a trusted, timestamped publisher signature on $path."
    }
    Write-Output "Verified publisher and timestamp on $path"
}
