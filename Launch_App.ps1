$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
try { $response = Invoke-WebRequest 'http://127.0.0.1:4173/' -TimeoutSec 2; if ($response.StatusCode -eq 200) { Start-Process 'http://127.0.0.1:4173/'; exit } } catch {}
$runtimeNode = 'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe'
if (-not (Test-Path -LiteralPath $runtimeNode)) { $runtimeNode = Get-ChildItem -Path 'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime*\dependencies\node\bin\node.exe' -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
if (-not $runtimeNode) { $runtimeNode = (Get-Command node -ErrorAction SilentlyContinue).Source }
if (-not $runtimeNode) { throw 'Node.js 22 or newer is required. Open this folder in Codex to launch the app.' }
Start-Process -FilePath $runtimeNode -ArgumentList 'server.mjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden
for ($attempt=0; $attempt -lt 30; $attempt++) {
    try { $response = Invoke-WebRequest 'http://127.0.0.1:4173/' -TimeoutSec 1; if ($response.StatusCode -eq 200) { Start-Process 'http://127.0.0.1:4173/'; exit } } catch {}
    Start-Sleep -Milliseconds 300
}
throw 'The server did not start. Open this folder in Codex for help.'
