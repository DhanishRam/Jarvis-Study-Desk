# Download and check the Windows installer. Run the .exe yourself to install.
$ErrorActionPreference = 'Stop'
$base = 'https://github.com/DhanishRam/Jarvis-Study-Desk/releases/latest/download'
$file = 'Jarvis-windows-x64-setup.exe'
$target = Join-Path (Get-Location).Path $file
if (Test-Path -LiteralPath $target) { throw "Move $target first." }
$tmp = [System.IO.Path]::GetTempFileName()
try {
    $sums = (Invoke-WebRequest -UseBasicParsing -Uri "$base/SHA256SUMS").Content
    if ($sums -is [byte[]]) { $sums = [Text.Encoding]::UTF8.GetString($sums) }
    $pattern = '(?m)^([0-9a-f]{64})  ' + [regex]::Escape($file) + '\r?$'
    $expected = [regex]::Match($sums, $pattern).Groups[1].Value
    if (!$expected) { throw 'Missing checksum.' }
    Invoke-WebRequest -UseBasicParsing -Uri "$base/$file" -OutFile $tmp
    if ((Get-FileHash -Algorithm SHA256 $tmp).Hash -ne $expected) { throw 'Checksum mismatch.' }
    [System.IO.File]::Move($tmp, $target)
    Write-Host "Verified $target. Open it to continue."
} finally {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp }
}
