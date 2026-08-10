# Generates a companion "<id>_fill.png" for every cursor outline PNG: opaque
# white wherever the pixel is NOT reachable from the border through transparent
# pixels (i.e. the shape's interior + the outline itself), transparent outside.
# Drawing this fill (tinted) UNDER the outline (tinted) fills the hollow interior
# with no seam. Also prints each outline's opaque bounding box (trim) so the RN
# preview can normalise sizes. Writes to assets/cursors/ and the Android drawables.
Add-Type -AssemblyName System.Drawing

$assetsDir = Join-Path $PSScriptRoot "..\assets\cursors"
$androidDir = Join-Path $PSScriptRoot "..\android\app\src\main\res\drawable-nodpi"
$ALPHA_T = 40   # <= this is "transparent" for flood purposes
$BOUNDS_T = 16  # > this counts as opaque content for the trim box

function Build-Fill($path) {
  $name = [System.IO.Path]::GetFileNameWithoutExtension($path)
  if ($name.EndsWith("_fill")) { return }

  $bmp = New-Object System.Drawing.Bitmap($path)
  $w = [int]$bmp.Width; $h = [int]$bmp.Height
  $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
  $data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $stride = $data.Stride
  $bytes = New-Object 'byte[]' ($stride * $h)
  [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
  $bmp.UnlockBits($data); $bmp.Dispose()

  $n = $w * $h
  $alpha = New-Object 'int[]' $n
  $minX = $w; $minY = $h; $maxX = -1; $maxY = -1
  for ($y = 0; $y -lt $h; $y++) {
    $ro = $y * $stride
    for ($x = 0; $x -lt $w; $x++) {
      $a = $bytes[$ro + $x * 4 + 3]
      $alpha[$y * $w + $x] = $a
      if ($a -gt $BOUNDS_T) {
        if ($x -lt $minX) { $minX = $x }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }

  # Flood exterior from border transparent pixels.
  $ext = New-Object 'bool[]' $n
  $stack = New-Object System.Collections.Generic.Stack[int]
  $hm1 = $h - 1; $wm1 = $w - 1
  for ($x = 0; $x -lt $w; $x++) {
    $i0 = $x; $i1 = $hm1 * $w + $x
    if ($alpha[$i0] -le $ALPHA_T) { $ext[$i0] = $true; $stack.Push($i0) }
    if ($alpha[$i1] -le $ALPHA_T) { $ext[$i1] = $true; $stack.Push($i1) }
  }
  for ($y = 0; $y -lt $h; $y++) {
    $i0 = $y * $w; $i1 = $y * $w + $wm1
    if ($alpha[$i0] -le $ALPHA_T -and -not $ext[$i0]) { $ext[$i0] = $true; $stack.Push($i0) }
    if ($alpha[$i1] -le $ALPHA_T -and -not $ext[$i1]) { $ext[$i1] = $true; $stack.Push($i1) }
  }
  $dx = @(1, -1, 0, 0); $dy = @(0, 0, 1, -1)
  while ($stack.Count -gt 0) {
    $i = $stack.Pop(); $x = $i % $w; $y = [int](($i - $x) / $w)
    for ($k = 0; $k -lt 4; $k++) {
      $nx = $x + $dx[$k]; $ny = $y + $dy[$k]
      if ($nx -ge 0 -and $nx -le $wm1 -and $ny -ge 0 -and $ny -le $hm1) {
        $j = $ny * $w + $nx
        if ($alpha[$j] -le $ALPHA_T -and -not $ext[$j]) { $ext[$j] = $true; $stack.Push($j) }
      }
    }
  }

  # Build fill bitmap: white where NOT exterior, transparent elsewhere.
  $out = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $od = $out.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::WriteOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $ostride = $od.Stride
  $obytes = New-Object 'byte[]' ($ostride * $h)
  for ($y = 0; $y -lt $h; $y++) {
    $ro = $y * $ostride
    for ($x = 0; $x -lt $w; $x++) {
      if (-not $ext[$y * $w + $x]) {
        $p = $ro + $x * 4
        $obytes[$p] = 255; $obytes[$p + 1] = 255; $obytes[$p + 2] = 255; $obytes[$p + 3] = 255
      }
    }
  }
  [System.Runtime.InteropServices.Marshal]::Copy($obytes, 0, $od.Scan0, $obytes.Length)
  $out.UnlockBits($od)

  $assetOut = Join-Path $assetsDir ("{0}_fill.png" -f $name)
  $out.Save($assetOut, [System.Drawing.Imaging.ImageFormat]::Png)
  $androidOut = Join-Path $androidDir ("cursor_{0}_fill.png" -f $name)
  $out.Save($androidOut, [System.Drawing.Imaging.ImageFormat]::Png)
  $out.Dispose()

  $bw = if ($maxX -ge $minX) { $maxX - $minX + 1 } else { $w }
  $bh = if ($maxY -ge $minY) { $maxY - $minY + 1 } else { $h }
  $bx = if ($maxX -ge $minX) { $minX } else { 0 }
  $by = if ($maxY -ge $minY) { $minY } else { 0 }
  "{0}: trim iw={1} ih={2} x={3} y={4} w={5} h={6}  -> wrote {0}_fill.png" -f $name, $w, $h, $bx, $by, $bw, $bh
}

Get-ChildItem (Join-Path $assetsDir "*.png") | ForEach-Object { Build-Fill $_.FullName }
