$ErrorActionPreference = 'Stop'
$unityPath = 'D:\Unity\Editors\6000.6.11f1\Editor\Unity.exe'
$logPath = Join-Path $PSScriptRoot 'unity-build.log'
$buildProcess = Start-Process -FilePath $unityPath -WindowStyle Hidden -ArgumentList @('-batchmode', '-nographics', '-projectPath', ('"' + $PSScriptRoot + '"'), '-executeMethod', 'Fixcel25D.Editor.ProjectSetup.Build', '-logFile', ('"' + $logPath + '"'), '-quit') -PassThru -Wait
if ($buildProcess.ExitCode -eq 198) {
    throw ('Unity batchmode thoát mã 198 khi lấy license/entitlement; đây không phải lỗi compile của project. Không cần mua gói trả phí nếu tài khoản đủ điều kiện Personal. Mở project bằng Unity Hub, kích hoạt Unity Personal miễn phí trong Manage licenses, sau đó dùng menu Fixcel 2.5D > Build Windows EXE trong Editor giao diện. Xem log: ' + $logPath)
}
if ($buildProcess.ExitCode -ne 0) { throw ('Unity build lỗi mã ' + $buildProcess.ExitCode + '. Xem ' + $logPath) }
Write-Output (Join-Path $PSScriptRoot 'Build\Windows\RungKhoiNguyen.exe')
