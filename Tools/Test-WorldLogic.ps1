$ErrorActionPreference = 'Stop'
$fixcelRoot = Split-Path $PSScriptRoot -Parent
$fixcelOutput = Join-Path $fixcelRoot 'Build/Checks'
New-Item -ItemType Directory -Force -Path $fixcelOutput | Out-Null
$fixcelUnityData = 'D:/Unity/Editors/6000.6.11f1/Editor/Data'
$fixcelDotnet = Join-Path $fixcelUnityData 'DotNetSdk/dotnet.exe'
$fixcelCompiler = Join-Path $fixcelUnityData 'DotNetSdk/sdk/8.0.318/Roslyn/bincore/csc.dll'
$fixcelRefDir = Join-Path $fixcelUnityData 'DotNetSdk/packs/Microsoft.NETCore.App.Ref/8.0.21/ref/net8.0'
$env:DOTNET_CLI_HOME = Join-Path $fixcelOutput 'dotnet-home'
$env:DOTNET_SKIP_FIRST_TIME_EXPERIENCE = '1'
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
Push-Location $fixcelRoot
try {
    $fixcelBase = Get-Content 'Library/Bee/artifacts/1900b0aE.dag/Assembly-CSharp.rsp' | Where-Object { $_ -notmatch '^-(out|refout):' }
    $fixcelKnown = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($fixcelLine in $fixcelBase) { if ($fixcelLine.EndsWith('.cs"')) { [void]$fixcelKnown.Add($fixcelLine.Trim('"').Replace('\','/')) } }
    $fixcelExtra = foreach ($fixcelFile in Get-ChildItem 'Assets/Fixcel25D/Runtime' -Recurse -Filter '*.cs') {
        $fixcelRelative = [System.IO.Path]::GetRelativePath($fixcelRoot,$fixcelFile.FullName).Replace('\','/')
        if (-not $fixcelKnown.Contains($fixcelRelative)) { '"'+$fixcelRelative+'"' }
    }
    @($fixcelBase) + @($fixcelExtra) + @('-out:"Build/Checks/Assembly-CSharp.dll"','-refout:"Build/Checks/Assembly-CSharp.ref.dll"') | Set-Content 'Build/Checks/runtime.rsp'
    & $fixcelDotnet $fixcelCompiler /noconfig /nostdlib '@Build/Checks/runtime.rsp' 2>&1 | Tee-Object 'Build/Checks/runtime-compile.log'
    if ($LASTEXITCODE -ne 0) { throw 'Runtime compile failed.' }
    $fixcelHarness = @('-target:exe','-out:"Build/Checks/WildlifeHeadlessCheck.dll"','-reference:"Build/Checks/Assembly-CSharp.dll"',('-reference:"'+$fixcelUnityData+'/Managed/UnityEngine/UnityEngine.CoreModule.dll"'))
    $fixcelHarness += Get-ChildItem $fixcelRefDir -Filter '*.dll' | ForEach-Object { '-reference:"'+$_.FullName+'"' }
    $fixcelHarness += '"Tools/WildlifeHeadlessCheck.cs"'
    $fixcelHarness | Set-Content 'Build/Checks/hunting.rsp'
    '{"runtimeOptions":{"tfm":"net8.0","framework":{"name":"Microsoft.NETCore.App","version":"8.0.21"}}}' | Set-Content 'Build/Checks/WildlifeHeadlessCheck.runtimeconfig.json'
    & $fixcelDotnet $fixcelCompiler /noconfig /nostdlib '@Build/Checks/hunting.rsp'
    if ($LASTEXITCODE -ne 0) { throw 'Logic harness compile failed.' }
    & $fixcelDotnet 'Build/Checks/WildlifeHeadlessCheck.dll' 2>&1 | Tee-Object 'Build/Checks/world-logic.log'
    if ($LASTEXITCODE -ne 0) { throw 'World logic checks failed.' }
} finally { Pop-Location }
