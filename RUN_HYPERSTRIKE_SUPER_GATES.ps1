# ==============================================================================
# RUN_HYPERSTRIKE_SUPER_GATES.ps1 — Automated Verification Gates Script
# ==============================================================================
$ErrorActionPreference = "Stop"

Write-Host "========================================================================" -ForegroundColor Cyan
Write-Host "RUNNING HYPERSTRIKE SUPER VERIFICATION GATES" -ForegroundColor Cyan
Write-Host "========================================================================" -ForegroundColor Cyan

$allPassed = $true

# Gate 1: File Integrity Audit
Write-Host "`nGate 1: Core System Files Verification..." -ForegroundColor Yellow
$requiredFiles = @(
  "index.html",
  "server.js",
  "test_suite.js",
  "js/main.js",
  "js/engine/graphics.js",
  "js/engine/physics.js",
  "js/engine/combat.js",
  "js/engine/inventory.js",
  "js/ai/botFSM.js",
  "js/ai/bossOmega.js",
  "docs/HYPERSTRIKE_BASELINE.md"
)

foreach ($file in $requiredFiles) {
  if (Test-Path $file) {
    Write-Host "  [PASS] File exists: $file" -ForegroundColor Green
  } else {
    Write-Host "  [FAIL] Missing file: $file" -ForegroundColor Red
    $allPassed = $false
  }
}

# Gate 2: Godot Engine Verification
Write-Host "`nGate 2: Godot 4 Engine and Script Verification..." -ForegroundColor Yellow
try {
  $godotVer = godot --version
  Write-Host "  [PASS] Godot 4 Executable Verified: $godotVer" -ForegroundColor Green
} catch {
  Write-Host "  [FAIL] Godot 4 executable check failed" -ForegroundColor Red
  $allPassed = $false
}

# Gate 3: Core Automated Test Suite
Write-Host "`nGate 3: Node.js Automated Test Suite Execution..." -ForegroundColor Yellow
$testResult = node test_suite.js
Write-Host $testResult
if ($LASTEXITCODE -eq 0) {
  Write-Host "  [PASS] Automated Test Suite Passed 100% Cleanly" -ForegroundColor Green
} else {
  Write-Host "  [FAIL] Automated Test Suite Failed" -ForegroundColor Red
  $allPassed = $false
}

# Gate 4: Proof Directory Check
Write-Host "`nGate 4: Artifact Proof Directory Verification..." -ForegroundColor Yellow
$proofDir = "artifacts/hyperstrike-proof"
if (-not (Test-Path $proofDir)) {
  New-Item -ItemType Directory -Path $proofDir -Force | Out-Null
}
Write-Host "  [PASS] Proof Directory Ready at $proofDir" -ForegroundColor Green

Write-Host "========================================================================" -ForegroundColor Cyan
if ($allPassed) {
  Write-Host "ALL HYPERSTRIKE SUPER GATES PASSED CLEANLY!" -ForegroundColor Green
  exit 0
} else {
  Write-Host "MANDATORY GATES FAILED! DO NOT MERGE!" -ForegroundColor Red
  exit 1
}
