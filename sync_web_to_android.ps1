$src = "C:\Users\Bluraj India\.gemini\antigravity\scratch\block-jam-blitz"
$dst = Join-Path $src "android_app\app\src\main\assets\www"

if (Test-Path $dst) {
  Remove-Item -Path $dst -Recurse -Force
}
New-Item -ItemType Directory -Path (Join-Path $dst "css") -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $dst "js") -Force | Out-Null

# Player game files only (admin.html and adminPanel.js stay private!)
Copy-Item (Join-Path $src "index.html") (Join-Path $dst "index.html") -Force
Copy-Item (Join-Path $src "css\styles.css") (Join-Path $dst "css\styles.css") -Force

Get-ChildItem (Join-Path $src "js\*.js") | Where-Object { $_.Name -ne "adminPanel.js" } | ForEach-Object {
  Copy-Item $_.FullName (Join-Path $dst ("js\" + $_.Name)) -Force
}

Write-Host "Synced web game assets cleanly to $dst"
