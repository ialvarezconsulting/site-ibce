<#
.SYNOPSIS
    Optimiza imágenes JPG/PNG a WebP redimensionado usando ffmpeg (libwebp).
    No modifica ni elimina los archivos originales.

.EXAMPLE
    # Optimizar toda la galería a 1280px máximo (WebP calidad 82)
    .\scripts\optimize-images.ps1

.EXAMPLE
    # Optimizar solo las imágenes usadas en 05-editorial con varios tamaños (srcset)
    .\scripts\optimize-images.ps1 `
        -Files "nosotros_20.png","nosotros_13.jpg","nosotros_16.jpg","pastos_danilo_wife.jpg" `
        -Widths 640,1280,1600 `
        -OutDir "context/images/optimized"

.EXAMPLE
    # Ajustar una imagen puntual de la raíz (ej. herosample.png)
    .\scripts\optimize-images.ps1 -SourceDir "context/images" -Files "herosample.png" -Widths 640,960,1440 -Quality 80
#>
[CmdletBinding()]
param(
    [string]$SourceDir = "context/images/gallery",
    [string]$OutDir = "context/images/optimized",
    [string[]]$Files,
    [string[]]$Widths = @("1280"),
    [ValidateRange(1, 100)]
    [int]$Quality = 82,
    [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# Normalizar parámetros (permite tanto array como lista separada por comas con powershell -File)
$fileList = @()
if ($Files) {
    $fileList = @($Files | ForEach-Object { $_ -split "," } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
}
$widthList = @($Widths | ForEach-Object { $_ -split "," } | ForEach-Object { $_.Trim() } | Where-Object { $_ } | ForEach-Object { [int]$_ })
if ($widthList.Count -eq 0) {
    throw "Debes indicar al menos un ancho válido en -Widths."
}

# Verificar ffmpeg
if (-not (Get-Command "ffmpeg" -ErrorAction SilentlyContinue)) {
    throw "No se encontró 'ffmpeg' en PATH. Instálalo con: winget install Gyan.FFmpeg"
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$resolvedSource = if ([System.IO.Path]::IsPathRooted($SourceDir)) { $SourceDir } else { Join-Path $repoRoot $SourceDir }
$resolvedOut = if ([System.IO.Path]::IsPathRooted($OutDir)) { $OutDir } else { Join-Path $repoRoot $OutDir }

if (-not (Test-Path $resolvedSource)) {
    throw "El directorio de origen no existe: $resolvedSource"
}

if (-not (Test-Path $resolvedOut)) {
    New-Item -ItemType Directory -Path $resolvedOut -Force | Out-Null
}

# Seleccionar archivos
$allowedExt = @(".jpg", ".jpeg", ".png", ".webp")
if ($fileList.Count -gt 0) {
    $targets = foreach ($name in $fileList) {
        $full = Join-Path $resolvedSource $name
        if (-not (Test-Path $full)) {
            Write-Warning "No se encontró: $full (omitido)"
            continue
        }
        Get-Item $full
    }
} else {
    $targets = Get-ChildItem -Path $resolvedSource -File | Where-Object {
        $allowedExt -contains $_.Extension.ToLowerInvariant()
    } | Sort-Object Name
}

if (-not $targets) {
    Write-Host "No hay imágenes para procesar."
    exit 0
}

$sortedWidths = @($widthList | Sort-Object -Unique)
$useWidthSuffix = $sortedWidths.Count -gt 1

$totalOrig = [long]0
$totalOut = [long]0
$processed = 0
$skipped = 0

foreach ($file in $targets) {
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($file.Name)
    $origBytes = $file.Length
    $fileHadOutput = $false

    foreach ($w in $sortedWidths) {
        $outName = if ($useWidthSuffix) { "$baseName-${w}w.webp" } else { "$baseName.webp" }
        $outPath = Join-Path $resolvedOut $outName

        if (-not $Force -and (Test-Path $outPath)) {
            $existing = Get-Item $outPath
            if ($existing.LastWriteTimeUtc -ge $file.LastWriteTimeUtc) {
                $skipped++
                continue
            }
        }

        $scaleFilter = "scale='min(iw,$w)':-2"
        & ffmpeg -hide_banner -loglevel error -y `
            -i $file.FullName `
            -vf $scaleFilter `
            -c:v libwebp `
            -quality $Quality `
            -compression_level 6 `
            -preset photo `
            $outPath

        if ($LASTEXITCODE -ne 0) {
            throw "ffmpeg falló procesando $($file.Name) (${w}px)."
        }

        $outBytes = (Get-Item $outPath).Length
        $totalOut += $outBytes
        $processed++
        $fileHadOutput = $true

        $origKB = [math]::Round($origBytes / 1KB, 1)
        $outKB = [math]::Round($outBytes / 1KB, 1)
        $pct = if ($origBytes -gt 0) { [math]::Round((1 - ($outBytes / $origBytes)) * 100, 1) } else { 0 }
        Write-Host ("OK  {0} -> {1} ({2} KB -> {3} KB, -{4}%)" -f $file.Name, $outName, $origKB, $outKB, $pct)
    }

    if ($fileHadOutput) {
        $totalOrig += $origBytes
    }
}

Write-Host ""
Write-Host "Resumen: $processed generada(s), $skipped omitida(s) (ya al día)."
if ($processed -gt 0 -and -not $useWidthSuffix) {
    $origMB = [math]::Round($totalOrig / 1MB, 2)
    $outMB = [math]::Round($totalOut / 1MB, 2)
    $savedPct = if ($totalOrig -gt 0) { [math]::Round((1 - ($totalOut / $totalOrig)) * 100, 1) } else { 0 }
    Write-Host "Peso total: $origMB MB -> $outMB MB (-$savedPct%)"
}
Write-Host "Salida: $resolvedOut"
