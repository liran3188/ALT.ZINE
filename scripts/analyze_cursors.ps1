Add-Type -AssemblyName System.Drawing

function Analyze($path) {
  $bmp = New-Object System.Drawing.Bitmap($path)
  $w = [int]$bmp.Width
  $h = [int]$bmp.Height
  $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
  $data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $stride = $data.Stride
  $bytes = New-Object 'byte[]' ($stride * $h)
  [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
  $bmp.UnlockBits($data)
  $bmp.Dispose()

  $n = $w * $h
  $alpha = New-Object 'int[]' $n
  $opaque = 0; $black = 0; $white = 0; $other = 0
  for ($y = 0; $y -lt $h; $y++) {
    $rowoff = $y * $stride
    for ($x = 0; $x -lt $w; $x++) {
      $p = $rowoff + $x * 4
      $b = $bytes[$p]; $g = $bytes[$p + 1]; $r = $bytes[$p + 2]; $a = $bytes[$p + 3]
      $alpha[$y * $w + $x] = $a
      if ($a -gt 40) {
        $opaque++
        $lum = 0.299 * $r + 0.587 * $g + 0.114 * $b
        if ($lum -lt 60) { $black++ } elseif ($lum -gt 195) { $white++ } else { $other++ }
      }
    }
  }

  # Flood exterior from all border transparent pixels.
  $ext = New-Object 'bool[]' $n
  $stack = New-Object System.Collections.Generic.Stack[int]
  $hm1 = $h - 1; $wm1 = $w - 1
  for ($x = 0; $x -lt $w; $x++) {
    $i0 = $x; $i1 = $hm1 * $w + $x
    if ($alpha[$i0] -le 40 -and -not $ext[$i0]) { $ext[$i0] = $true; $stack.Push($i0) }
    if ($alpha[$i1] -le 40 -and -not $ext[$i1]) { $ext[$i1] = $true; $stack.Push($i1) }
  }
  for ($y = 0; $y -lt $h; $y++) {
    $i0 = $y * $w; $i1 = $y * $w + $wm1
    if ($alpha[$i0] -le 40 -and -not $ext[$i0]) { $ext[$i0] = $true; $stack.Push($i0) }
    if ($alpha[$i1] -le 40 -and -not $ext[$i1]) { $ext[$i1] = $true; $stack.Push($i1) }
  }
  $dx = @(1, -1, 0, 0); $dy = @(0, 0, 1, -1)
  while ($stack.Count -gt 0) {
    $i = $stack.Pop()
    $x = $i % $w; $y = [int](($i - $x) / $w)
    for ($k = 0; $k -lt 4; $k++) {
      $nx = $x + $dx[$k]; $ny = $y + $dy[$k]
      if ($nx -ge 0 -and $nx -le $wm1 -and $ny -ge 0 -and $ny -le $hm1) {
        $j = $ny * $w + $nx
        if ($alpha[$j] -le 40 -and -not $ext[$j]) { $ext[$j] = $true; $stack.Push($j) }
      }
    }
  }
  $interior = 0
  for ($i = 0; $i -lt $n; $i++) { if ($alpha[$i] -le 40 -and -not $ext[$i]) { $interior++ } }

  "{0}: {1}x{2} opaque={3} (black={4} white={5} other={6}) enclosedTransparent={7}" -f (Split-Path $path -Leaf), $w, $h, $opaque, $black, $white, $other, $interior
}

Get-ChildItem (Join-Path $PSScriptRoot "..\assets\cursors\*.png") | ForEach-Object { Analyze $_.FullName }
