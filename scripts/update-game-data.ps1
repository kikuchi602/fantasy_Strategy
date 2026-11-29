param(
    [string]$Workbook,
    [string]$Sheets,
    [switch]$ValidateOnly
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$env:PYTHONIOENCODING = 'utf-8'

try {
    Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
    if (-not $Workbook -and (Test-Path -LiteralPath 'game_data.xlsx' -PathType Leaf)) {
        $Workbook = 'game_data.xlsx'
    }
    if (-not $Workbook) {
        Write-Host 'リポジトリ直下に game_data.xlsx がありません。'
        Write-Host 'Google スプレッドシートの @game_data を「ファイル → ダウンロード → Microsoft Excel (.xlsx)」で保存し、選択してください。'
        $folderSettings = Get-ItemProperty -LiteralPath 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders' -ErrorAction SilentlyContinue
        $downloadFolder = [Environment]::ExpandEnvironmentVariables([string]$folderSettings.'{374DE290-123F-4565-9164-39C4925E467B}')
        if (-not $downloadFolder) { $downloadFolder = Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads' }

        Add-Type -AssemblyName System.Windows.Forms
        $picker = [System.Windows.Forms.OpenFileDialog]::new()
        try {
            $picker.Title = 'ダウンロードした @game_data の .xlsx を選択'
            $picker.Filter = 'Excel ブック (*.xlsx)|*.xlsx'
            $picker.RestoreDirectory = $true
            if (Test-Path -LiteralPath $downloadFolder -PathType Container) { $picker.InitialDirectory = $downloadFolder }
            if ($picker.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { exit 0 }
            $Workbook = $picker.FileName
        } finally {
            $picker.Dispose()
        }
    }

    $inputFile = Get-Item -LiteralPath $Workbook
    if ($inputFile.PSIsContainer -or $inputFile.Extension -ine '.xlsx') {
        throw '@game_data からダウンロードした .xlsx を指定してください。'
    }

    if (-not $Sheets) {
        $Sheets = Read-Host '変更したシート名を入力（例 出現敵、複数は 出現敵,ネームドユニット）'
    }
    $sheetNames = @($Sheets -split '[,、]' | ForEach-Object { $_.Trim() } | Where-Object { $_ } | Select-Object -Unique)
    if (-not $sheetNames.Count) { exit 0 }

    $python = Get-Command py.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    $pythonArgs = @('-3')
    if (-not $python) {
        $python = Get-Command python.exe -CommandType Application | Select-Object -First 1
        $pythonArgs = @()
    }
    $converterArgs = @('scripts/game_data_converter.py', '--input', $inputFile.FullName)
    foreach ($name in $sheetNames) { $converterArgs += @('--sheet', $name) }

    Write-Host "入力 $($inputFile.FullName)"
    Write-Host "対象 $($sheetNames -join '、')"
    $previewReport = Join-Path ([IO.Path]::GetTempPath()) ("fantasy-strategy-data-check-" + [Guid]::NewGuid() + ".json")
    & $python.Source @pythonArgs @converterArgs --dry-run --report $previewReport
    $validationExit = $LASTEXITCODE
    if ($validationExit -ne 0) { exit $validationExit }
    if ($ValidateOnly -or (Read-Host '検証結果を確認し、ゲーム用JSONを更新する場合は Y') -ine 'Y') { exit 0 }

    & $python.Source @pythonArgs @converterArgs
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    git --no-pager diff --stat -- data/source/export/json
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
