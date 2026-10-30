param(
  [string]$ChromePath = 'C:\Program Files\Google\Chrome\Application\chrome.exe',
  [string]$BaseUrl = 'http://127.0.0.1:4173/Cao/'
)
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$outputDir = Join-Path $repoRoot 'docs\screenshots'
New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
$renderTemp = Join-Path ([IO.Path]::GetTempPath()) ('cao-render-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $renderTemp | Out-Null
$profile = Join-Path $renderTemp 'profile'
$common = @('--headless','--disable-gpu','--no-first-run','--no-default-browser-check',('--user-data-dir=' + $profile),'--force-device-scale-factor=1','--hide-scrollbars')
function Invoke-Render([string[]]$RenderArgs, [string]$Name) {
  $stdoutPath = Join-Path $renderTemp ($Name + '.html')
  $stderrPath = Join-Path $renderTemp ($Name + '.log')
  $renderProcess = Start-Process -FilePath $ChromePath -ArgumentList ($common + $RenderArgs) -WindowStyle Hidden -PassThru -Wait -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath
  if ($renderProcess.ExitCode -ne 0) { throw (Get-Content -LiteralPath $stderrPath -Raw) }
  return $stdoutPath
}
# The fixture runs only against the local site in same-origin iframes; it does not control a user browser.
$fixtureUrl = $BaseUrl + 'scripts/browser-qa-fixture.html'
$domPath = Invoke-Render @('--window-size=1440,900','--timeout=60000','--virtual-time-budget=60000','--dump-dom',$fixtureUrl) 'browser-qa'
$dom = Get-Content -LiteralPath $domPath -Raw -Encoding UTF8
$match = [regex]::Match($dom,'<pre id="qa-result">([\s\S]*?)</pre>')
if (-not $match.Success) { throw 'Browser QA output missing.' }
$json = [Net.WebUtility]::HtmlDecode($match.Groups[1].Value)
if ($json -eq 'RUNNING') { throw 'Browser QA did not complete within the rendering budget.' }
$report = $json | ConvertFrom-Json
[IO.File]::WriteAllText((Join-Path $repoRoot 'docs\browser-verification.json'),$json,[Text.UTF8Encoding]::new($false))
if ($report.status -ne 'PASS') { throw ('Browser QA failed: ' + ($report.failures -join ', ')) }
foreach ($language in @('zh','en')) {
  foreach ($width in @(1440,390)) {
    $label = if ($width -eq 1440) { 'desktop' } else { 'mobile' }
    $heightKey = $language + '-' + $width
    $height = [int]$report.homeHeights.$heightKey
    $captureUrl = if ($width -eq 390) { $BaseUrl + 'scripts/browser-qa-fixture.html?capture=1&width=390&lang=' + $language } else { $BaseUrl + '?lang=' + $language }
    $imagePath = Join-Path $outputDir ('home-' + $label + '-' + $language + '.png')
    $null = Invoke-Render @(('--window-size=' + $width + ',' + $height),'--virtual-time-budget=3000',('--screenshot=' + $imagePath),$captureUrl) ('home-' + $label + '-' + $language)
    Write-Output ('Screenshot: ' + $imagePath)
  }
}
Write-Output ('Browser QA: ' + $report.checks + ' checks, ' + $report.cases.Count + ' page/language/width cases.')
