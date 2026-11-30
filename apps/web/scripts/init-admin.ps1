$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath (Join-Path $PSScriptRoot '..')
try {
    $env:QN_ADMIN_NAME = Read-Host 'Administrator full name'
    $env:QN_ADMIN_EMAIL = Read-Host 'Administrator email (use a new address)'
    $secret = Read-Host 'Administrator password (12+ characters, max 72 UTF-8 bytes)' -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try { $env:QN_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); $secret.Dispose() }
    node --env-file=.env.local scripts/init-admin.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Administrator initialization failed.' }
} finally {
    Remove-Item Env:QN_ADMIN_PASSWORD,Env:QN_ADMIN_EMAIL,Env:QN_ADMIN_NAME -ErrorAction SilentlyContinue
    Pop-Location
}
