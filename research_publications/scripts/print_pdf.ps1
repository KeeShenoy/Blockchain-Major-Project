# Prints HTML files to PDF with headless Microsoft Edge (used because no TeX distribution is
# installed in the authoring environment). Usage:
#   powershell -File research_publications\scripts\print_pdf.ps1 <file-or-folder> [...]
# Each <name>.html becomes <name>.pdf next to it. A folder means every .html file in it.
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Paths)
$Files = foreach ($p in $Paths) {
    if (Test-Path $p -PathType Container) { Get-ChildItem $p -Filter *.html | ForEach-Object FullName } else { $p }
}
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$profile = Join-Path $env:TEMP "research-pdf-edge-profile"
foreach ($f in $Files) {
    $full = (Resolve-Path $f).Path
    $out = [System.IO.Path]::ChangeExtension($full, ".pdf")
    $url = ([System.Uri]$full).AbsoluteUri
    $args = @("--headless", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=15000",
              "--user-data-dir=`"$profile`"", "--print-to-pdf=`"$out`"", $url)
    $p = Start-Process -FilePath $edge -ArgumentList $args -Wait -PassThru
    $len = if (Test-Path $out) { (Get-Item $out).Length } else { 0 }
    "{0} -> {1} bytes (exit {2})" -f (Split-Path $full -Leaf), $len, $p.ExitCode
}
