# Compose English store artwork around unmodified Android captures.
Add-Type -AssemblyName System.Drawing
$root=Join-Path (Split-Path -Parent $PSScriptRoot) 'Marketing'
$copy=@(
 @('World','One moment, worldwide','Slide the time in any city to compare them all.'),
 @('Search','Find your place','Search over five million places offline.'),
 @('Share','Plan across borders','Share local times or add a date to your calendar.'),
 @('Settings','Make it yours','Choose your language, clock format and layout.')

)
function HexColor($hex){[Drawing.ColorTranslator]::FromHtml($hex)}
function Label($s,$size,$y,$color,$style){
 $font=[Drawing.Font]::new('Segoe UI',$size,$style,[Drawing.GraphicsUnit]::Pixel)
 $brush=[Drawing.SolidBrush]::new((HexColor $color))
 $fmt=[Drawing.StringFormat]::new()
 $fmt.Alignment='Center'
 $g.DrawString($s,$font,$brush,[Drawing.PointF]::new(540,$y),$fmt)
 $font.Dispose();$brush.Dispose();$fmt.Dispose()
}
foreach($line in $copy){
 $file=Join-Path $root "Screens/$($line[0]).png"
 if(!(Test-Path $file)){continue}
 $img=[Drawing.Image]::FromFile($file)
 $canvas=[Drawing.Bitmap]::new(1080,1920)
 $g=[Drawing.Graphics]::FromImage($canvas)
 $g.SmoothingMode='AntiAlias'
 $g.InterpolationMode='HighQualityBicubic'
 $g.TextRenderingHint='AntiAliasGridFit'
 $bg=[Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Rectangle]::new(0,0,1080,1920),(HexColor '#0c1726'),(HexColor '#096270'),150)
 $g.FillRectangle($bg,0,0,1080,1920)
 $pen=[Drawing.Pen]::new([Drawing.Color]::FromArgb(48,83,220,234),2)
 foreach($r in 540,610,690,790){$g.DrawEllipse($pen,540-$r,1130-$r,2*$r,2*$r)}
 for($j=0;$j -lt 120;$j++){
  $theta=$j*[Math]::PI/60
  $len=if($j%5){12}else{35}
  $x=[Math]::Cos($theta);$y=[Math]::Sin($theta)
  $g.DrawLine($pen,[float](540+545*$x),[float](1130+545*$y),[float](540+(545+$len)*$x),[float](1130+(545+$len)*$y))
 }
 Label 'Timeora' 40 48 '#51e7f5' 'Bold'
 Label $line[1] 76 111 '#f5f9ff' 'Bold'
 Label $line[2] 36 227 '#c4e4ea' 'Regular'
 $path=[Drawing.Drawing2D.GraphicsPath]::new()
 $path.AddArc(198,324,84,84,180,90);$path.AddArc(798,324,84,84,270,90)
 $path.AddArc(798,1760,84,84,0,90);$path.AddArc(198,1760,84,84,90,90);$path.CloseFigure()
 $rim=[Drawing.Pen]::new((HexColor '#779ba9'),29)
 $g.DrawPath($rim,$path);$rim.Color=(HexColor '#070b11');$rim.Width=24;$g.DrawPath($rim,$path)
 $g.SetClip($path)
 $g.DrawImage($img,198,324,684,1520)
 $g.ResetClip()
 $canvas.Save((Join-Path $root "$($line[0]).png"),[Drawing.Imaging.ImageFormat]::Png)
 $img.Dispose();$g.Dispose();$canvas.Dispose();$path.Dispose();$rim.Dispose();$pen.Dispose();$bg.Dispose()
}

