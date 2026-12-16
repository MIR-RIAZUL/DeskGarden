param(
  [string]$PackageName = "",
  [string]$Publisher = "",
  [string]$PublisherDisplayName = "",
  [string]$Version = "1.1.0.0",
  [switch]$DevTest,
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$staging = Join-Path $PSScriptRoot "staging"
$outDir = Join-Path $PSScriptRoot "out"
$assetsSrc = Join-Path $PSScriptRoot "assets"
$manifestTemplate = Join-Path $PSScriptRoot "AppxManifest.xml"

# Locate Windows 10/11 SDK makeappx.exe and signtool.exe
$sdkBinRoot = "C:\Program Files (x86)\Windows Kits\10\bin"
$makeappx = Get-ChildItem $sdkBinRoot -Recurse -Filter "makeappx.exe" -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -like "*\x64\*" } |
  Sort-Object FullName -Descending |
  Select-Object -First 1 -ExpandProperty FullName

$signtool = Get-ChildItem $sdkBinRoot -Recurse -Filter "signtool.exe" -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -like "*\x64\*" } |
  Sort-Object FullName -Descending |
  Select-Object -First 1 -ExpandProperty FullName

if (-not $makeappx) {
  throw "Windows SDK makeappx.exe (x64) not found under $sdkBinRoot."
}

if (-not $SkipBuild) {
  Write-Host "Building release binary (npm run build + cargo build --release)..."
  Push-Location $repoRoot
  try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Frontend build failed" }
    npx tauri build --no-bundle
    if ($LASTEXITCODE -ne 0) { throw "Tauri release build failed" }
  } finally {
    Pop-Location
  }
}

$releaseExe = Join-Path $repoRoot "src-tauri\target\release\deskgarden.exe"
if (-not (Test-Path $releaseExe)) {
  throw "Release executable not found at $releaseExe"
}

if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Force -Path $staging | Out-Null
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

Copy-Item $releaseExe (Join-Path $staging "deskgarden.exe")
Copy-Item -Recurse $assetsSrc (Join-Path $staging "assets")

$manifestContent = Get-Content -Raw -Path $manifestTemplate
if ($DevTest) {
  if (-not $PackageName) { $PackageName = "DeskGarden.FocusTimer.DevTest" }
  if (-not $Publisher) { $Publisher = "CN=DeskGardenDevTest" }
  if (-not $PublisherDisplayName) { $PublisherDisplayName = "DeskGarden Dev Test" }
}

if ($PackageName) {
  $manifestContent = $manifestContent.Replace("REPLACE-WITH-PARTNER-CENTER-PACKAGE-NAME", $PackageName)
}
if ($Publisher) {
  $manifestContent = $manifestContent.Replace("CN=REPLACE-WITH-PARTNER-CENTER-PUBLISHER-ID", $Publisher)
}
if ($PublisherDisplayName) {
  $manifestContent = $manifestContent.Replace("REPLACE-WITH-PUBLISHER-DISPLAY-NAME", $PublisherDisplayName)
}
$manifestContent = $manifestContent -replace 'Version="[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+"', "Version=`"$Version`""

if (-not $DevTest -and $manifestContent -match "REPLACE-WITH-") {
  Write-Warning "Manifest still contains REPLACE-WITH-* placeholders. Pass -PackageName, -Publisher, -PublisherDisplayName with your Partner Center identity before uploading to Microsoft Store."
}

Set-Content -Path (Join-Path $staging "AppxManifest.xml") -Value $manifestContent -Encoding UTF8

$suffix = if ($DevTest) { "-dev" } else { "-store" }
$msixPath = Join-Path $outDir "DeskGarden-$Version$suffix.msix"
if (Test-Path $msixPath) { Remove-Item -Force $msixPath }

Write-Host "Packing MSIX with $makeappx..."
& $makeappx pack /o /d $staging /p $msixPath
if ($LASTEXITCODE -ne 0) { throw "makeappx pack failed" }

if ($DevTest) {
  if (-not $signtool) { throw "signtool.exe not found for DevTest signing" }
  $cert = New-SelfSignedCertificate -Type Custom -Subject $Publisher `
    -KeyUsage DigitalSignature -FriendlyName "DeskGarden DevTest" `
    -CertStoreLocation "Cert:\CurrentUser\My" `
    -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3", "2.5.29.19={text}")

  $cerPath = Join-Path $outDir "DeskGardenDevTest.cer"
  Export-Certificate -Cert $cert -FilePath $cerPath | Out-Null
  & $signtool sign /fd SHA256 /sha1 $cert.Thumbprint $msixPath
  if ($LASTEXITCODE -ne 0) { throw "signtool failed" }

  Write-Host "DevTest signed MSIX ready: $msixPath"
  Write-Host "Cert thumbprint: $($cert.Thumbprint)"
} else {
  Write-Host "Store MSIX ready (unsigned for Partner Center signing): $msixPath"
}
