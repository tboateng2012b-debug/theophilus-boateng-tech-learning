param(
    [string]$KeystorePath = (Join-Path $HOME "TBTL-Android-Upload-Key.p12"),
    [string]$ProjectDirectory = (Join-Path $HOME "TBTL-Android")
)

$ErrorActionPreference = "Stop"

function Stop-WithMessage([string]$Message) {
    Write-Host $Message -ForegroundColor Yellow
    exit 1
}

if (-not (Get-Command bubblewrap -ErrorAction SilentlyContinue)) {
    Stop-WithMessage "Bubblewrap is not installed. Run: npm install --global @bubblewrap/cli"
}
if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) {
    Stop-WithMessage "Java keytool was not found. Install Android Studio or a supported JDK, then reopen PowerShell."
}
if (-not (Test-Path -LiteralPath $KeystorePath -PathType Leaf)) {
    Stop-WithMessage ("The original signing key was not found at: " + $KeystorePath + ". Do not create a replacement yet. Find the original TBTL-Android-Upload-Key.p12 first, then run this script with -KeystorePath pointing to it.")
}
$KeystorePath = (Resolve-Path -LiteralPath $KeystorePath).Path

$manifestPath = Join-Path $ProjectDirectory "twa-manifest.json"
if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
    Write-Host "The TWA project has not been initialized yet." -ForegroundColor Yellow
    Write-Host "Run these commands first:"
    Write-Host ("  New-Item -ItemType Directory -Force -Path '" + $ProjectDirectory + "'")
    Write-Host ("  Set-Location '" + $ProjectDirectory + "'")
    Write-Host '  bubblewrap init --manifest="https://theophilus-boateng-tech-learning.vercel.app/app.webmanifest"'
    Write-Host "Confirm package ID: com.theophilusboateng.techlearning"
    Write-Host "When Bubblewrap offers to create a new key, decline. Keep the existing key."
    exit 1
}

$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
if ($manifest.packageId -ne "com.theophilusboateng.techlearning") {
    Stop-WithMessage "The package ID in twa-manifest.json does not match the planned app ID. Stop and confirm the correct Play Store package ID before signing."
}
if (-not $manifest.signingKey) {
    $manifest | Add-Member -NotePropertyName signingKey -NotePropertyValue ([pscustomobject]@{ path = $KeystorePath; alias = "tbtl" })
} else {
    $manifest.signingKey.path = $KeystorePath
    $manifest.signingKey.alias = "tbtl"
}
$manifestJson = $manifest | ConvertTo-Json -Depth 100
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, $utf8NoBom)

Write-Host "Checking the existing PKCS12 key and alias. Enter its password in the PowerShell prompt; do not paste it into chat." -ForegroundColor Cyan
& keytool -list -keystore $KeystorePath -storetype PKCS12 -alias "tbtl"
if ($LASTEXITCODE -ne 0) {
    Stop-WithMessage "The key could not be opened with alias tbtl. Check that you selected the correct original key and password. No replacement key was created."
}

Push-Location $ProjectDirectory
try {
    Write-Host "Building the signed Android APK and App Bundle. Bubblewrap will prompt for the key password." -ForegroundColor Cyan
    & bubblewrap build --signingKeyPath="$KeystorePath" --signingKeyAlias="tbtl"
    if ($LASTEXITCODE -ne 0) {
        Stop-WithMessage "Bubblewrap build failed. Read the error above; no Play Store upload was made."
    }

    $aab = Join-Path $ProjectDirectory "app-release-bundle.aab"
    $apk = Join-Path $ProjectDirectory "app-release-signed.apk"
    if (-not (Test-Path -LiteralPath $aab -PathType Leaf)) {
        Stop-WithMessage "Bubblewrap did not produce app-release-bundle.aab."
    }
    if (-not (Test-Path -LiteralPath $apk -PathType Leaf)) {
        Stop-WithMessage "Bubblewrap did not produce app-release-signed.apk."
    }

    Write-Host "Build outputs:" -ForegroundColor Green
    Get-Item -LiteralPath $aab, $apk | Select-Object FullName, Length, LastWriteTime | Format-Table -AutoSize
    Write-Host "AAB and APK files were created. Do not upload until Digital Asset Links and the Play signing-certificate details are confirmed." -ForegroundColor Yellow
    Write-Host "The AAB is signed with the original upload key. Keep that key and its password backed up privately."
} finally {
    Pop-Location
}
