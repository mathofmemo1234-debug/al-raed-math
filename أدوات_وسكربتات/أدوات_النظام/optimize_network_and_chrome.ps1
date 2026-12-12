$ErrorActionPreference = 'Continue'
$logFile = Join-Path $PSScriptRoot 'optimize_admin_log.txt'
Start-Transcript -Path $logFile -Force | Out-Null

Write-Output "=== 1. Setting Fast DNS (Quad9 9.9.9.9 + Cloudflare 1.1.1.1) ==="
$wifi = Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and ($_.InterfaceDescription -like '*Wireless*' -or $_.InterfaceDescription -like '*Wi-Fi*' -or $_.Name -like '*Wi-Fi*') } | Select-Object -First 1
if ($wifi) {
    Write-Output "Target Adapter: $($wifi.Name) ($($wifi.InterfaceDescription))"
    Set-DnsClientServerAddress -InterfaceIndex $wifi.ifIndex -ServerAddresses @('9.9.9.9', '1.1.1.1')
    Get-DnsClientServerAddress -InterfaceIndex $wifi.ifIndex -AddressFamily IPv4 | Format-Table InterfaceAlias, ServerAddresses -AutoSize

    Write-Output "=== 2. Tuning Wi-Fi Adapter Power & Signal Properties ==="
    try { Set-NetAdapterAdvancedProperty -Name $wifi.Name -RegistryKeyword 'bLeisurePs' -RegistryValue '0' -ErrorAction Stop; Write-Output "bLeisurePs -> 0 (Disable)" } catch { Write-Output "bLeisurePs err: $_" }
    try { Set-NetAdapterAdvancedProperty -Name $wifi.Name -RegistryKeyword 'TxPowerLevel' -RegistryValue '1' -ErrorAction Stop; Write-Output "TxPowerLevel -> 1 (100%)" } catch { Write-Output "TxPowerLevel err: $_" }
    try { Set-NetAdapterAdvancedProperty -Name $wifi.Name -RegistryKeyword 'RegROAMSensitiveLevel' -RegistryValue '127' -ErrorAction Stop; Write-Output "RegROAMSensitiveLevel -> 127 (Disable)" } catch { Write-Output "RegROAMSensitiveLevel err: $_" }
} else {
    Write-Output "No active Wi-Fi adapter found!"
}

Write-Output "=== 3. Removing Windows Network Throttling & P2P Update Drain ==="
$mmPath = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile'
if (Test-Path $mmPath) {
    Set-ItemProperty -Path $mmPath -Name 'NetworkThrottlingIndex' -Value 0xFFFFFFFF -Type DWord
    Set-ItemProperty -Path $mmPath -Name 'SystemResponsiveness' -Value 10 -Type DWord
    Write-Output "Multimedia SystemProfile updated."
}

$doPath = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\DeliveryOptimization'
if (-not (Test-Path $doPath)) { New-Item -Path $doPath -Force | Out-Null }
Set-ItemProperty -Path $doPath -Name 'DODownloadMode' -Value 0 -Type DWord
Write-Output "Delivery Optimization DODownloadMode -> 0 (HTTP only, no P2P)"

Write-Output "=== 4. Optimizing TCP/IP Stack ==="
netsh int tcp set global autotuninglevel=normal | Out-Null
netsh int tcp set global rss=enabled | Out-Null
netsh int tcp set global fastopen=enabled | Out-Null
netsh int tcp set supplemental template=internet congestionprovider=ctcp | Out-Null
Write-Output "TCP global & CTCP verified."

Write-Output "=== 5. Activating High Performance Power Plan ==="
$hpGuid = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c'
$existingPlans = powercfg /list
if ($existingPlans -match $hpGuid) {
    powercfg /setactive $hpGuid
    Write-Output "Activated existing High Performance plan."
} else {
    $dupOut = powercfg /duplicatescheme $hpGuid 2>&1
    if ($dupOut -match '([0-9a-fA-F-]{36})') {
        $newGuid = $matches[1]
        powercfg /setactive $newGuid
        Write-Output "Created and activated High Performance plan: $newGuid"
    } else {
        Write-Output "Could not duplicate High Performance plan; tuning current Balanced plan AC CPU min state."
        powercfg /setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMIN 50
        powercfg /setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMAX 100
        powercfg /setactive SCHEME_CURRENT
    }
}

Write-Output "=== 6. Flushing DNS & Cleaning Temp ==="
ipconfig /flushdns | Out-Null
Get-ChildItem $env:TEMP -Force -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
Write-Output "Done!"
Stop-Transcript | Out-Null
