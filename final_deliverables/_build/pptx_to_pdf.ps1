# Exports a .pptx to PDF with PowerPoint (for visual QA).
#   powershell -ExecutionPolicy Bypass -File pptx_to_pdf.ps1 <pptx> <pdf>
param([string]$Pptx, [string]$Pdf)
$Pptx = (Resolve-Path $Pptx).Path
$Pdf = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Pdf))
New-Item -ItemType Directory -Force (Split-Path $Pdf) | Out-Null
$app = New-Object -ComObject PowerPoint.Application
try {
  $p = $app.Presentations.Open($Pptx, $true, $false, $false)
  $p.SaveAs($Pdf, 32)
  "slides: " + $p.Slides.Count
  $p.Close()
} finally {
  $app.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
"pdf: $Pdf"
