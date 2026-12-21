$ErrorActionPreference = "Stop"

$AppRoot = Split-Path -Parent $PSScriptRoot
Set-Location $AppRoot

# Normalize JAVA_HOME (strip whitespace/newlines and trailing \bin)
if ($env:JAVA_HOME) {
    $cleanJava = $env:JAVA_HOME.Trim().TrimEnd('\', '/')
    if ($cleanJava.EndsWith("\bin", [System.StringComparison]::OrdinalIgnoreCase)) {
        $cleanJava = $cleanJava.Substring(0, $cleanJava.Length - 4)
    }
    $env:JAVA_HOME = $cleanJava
}
if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) {
    if (Test-Path "C:\Program Files\Java\jdk-17\bin\java.exe") {
        $env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
    }
}

# Staging environment variables (scoped to this build process; does not overwrite .env)
$env:EXPO_PUBLIC_API_URL = "https://staging.akvika.com"
$env:EXPO_PUBLIC_REVERB_HOST = "staging.akvika.com"
$env:EXPO_PUBLIC_REVERB_PORT = "443"
$env:EXPO_PUBLIC_REVERB_SCHEME = "wss"
if (-not $env:EXPO_PUBLIC_REVERB_APP_KEY) {
    $env:EXPO_PUBLIC_REVERB_APP_KEY = "akhilam-reverb-key"
}

Write-Host "==> Running TypeScript check..." -ForegroundColor Cyan
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw "TypeScript check failed." }

if (-not (Test-Path (Join-Path $AppRoot "android"))) {
    Write-Host "==> Generating native Android project (expo prebuild)..." -ForegroundColor Cyan
    npx expo prebuild --platform android
    if ($LASTEXITCODE -ne 0) { throw "expo prebuild failed." }
}

Write-Host "==> Building Android Release/Staging APK..." -ForegroundColor Cyan
Set-Location (Join-Path $AppRoot "android")
.\gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
if ($LASTEXITCODE -ne 0) { throw "Gradle assembleRelease failed." }

$ApkPath = Join-Path $AppRoot "android\app\build\outputs\apk\release\app-release.apk"
if (Test-Path $ApkPath) {
    Write-Host "==> Staging APK built successfully:" -ForegroundColor Green
    Write-Host "    $ApkPath" -ForegroundColor Yellow
} else {
    throw "APK not found at expected path: $ApkPath"
}
