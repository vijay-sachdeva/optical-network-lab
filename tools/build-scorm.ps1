# Builds a SCORM 1.2 package: dist/optical-network-lab-scorm-<version>.zip
# Usage: powershell -ExecutionPolicy Bypass -File tools/build-scorm.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$version = "0.2.0"
$staging = Join-Path $root "dist\scorm-staging"
$out = Join-Path $root "dist\optical-network-lab-scorm-$version.zip"

if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Force (Join-Path $staging "js\data") | Out-Null
New-Item -ItemType Directory -Force (Join-Path $staging "css") | Out-Null

Copy-Item (Join-Path $root "index.html") $staging
Copy-Item (Join-Path $root "css\styles.css") (Join-Path $staging "css")
Copy-Item (Join-Path $root "js\app.js"), (Join-Path $root "js\lms.js") (Join-Path $staging "js")
Copy-Item (Join-Path $root "js\data\*.js") (Join-Path $staging "js\data")
Copy-Item (Join-Path $PSScriptRoot "scorm\imsmanifest.xml") $staging

if (Test-Path $out) { Remove-Item -Force $out }
if (-not (Test-Path (Join-Path $root "dist"))) { New-Item -ItemType Directory (Join-Path $root "dist") | Out-Null }
Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $out
Remove-Item -Recurse -Force $staging
Write-Host "SCORM package built: $out"
Write-Host "Import into your LMS as a SCORM 1.2 course. Completion + score report from the final exam (mastery 80)."
