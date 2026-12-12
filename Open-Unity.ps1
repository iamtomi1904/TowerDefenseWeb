$ErrorActionPreference = 'Stop'
$projectPath = $PSScriptRoot
$unityPath = 'D:\Unity\Editors\6000.6.11f1\Editor\Unity.exe'
if (!(Test-Path -LiteralPath $unityPath)) { throw 'Unity 6000.6.11f1 chưa có ở đường dẫn đã cấu hình.' }
Start-Process -FilePath $unityPath -ArgumentList @('-projectPath', ('"' + $projectPath + '"'))
