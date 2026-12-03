# Opens a .docx in Word, updates the table of contents and all fields, saves it, and exports a PDF.
#   powershell -ExecutionPolicy Bypass -File word_finalize.ps1 <docx> [<pdf>]
param([string]$Docx, [string]$Pdf = "")
$Docx = (Resolve-Path $Docx).Path
if (-not $Pdf) { $Pdf = [System.IO.Path]::ChangeExtension($Docx, ".pdf") }
if (-not [System.IO.Path]::IsPathRooted($Pdf)) { $Pdf = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Pdf)) }
New-Item -ItemType Directory -Force (Split-Path $Pdf) | Out-Null
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($Docx, $false, $false)
  foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
  $doc.Fields.Update() | Out-Null
  foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
  $doc.Save()
  $doc.ExportAsFixedFormat($Pdf, 17)
  "pages: " + $doc.ComputeStatistics(2)
  $doc.Close($false)
} finally {
  $word.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
"pdf: $Pdf"
