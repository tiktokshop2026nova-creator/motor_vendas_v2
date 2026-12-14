param(
  [string]$TemplateId = 'TemplateBase5050',
  [string]$OutputPath = 'F:\TikTok_Lab_Produtos\motor_vendas\renders\template_base_5050_v1.mp4',
  [float]$Scale = 0.5,
  [string]$Gl = 'angle',
  [int]$Concurrency = 2,
  [string]$ChromeMode = 'headless-shell'
)

# Set environment variables as specified
$env:TEMP = "F:\TikTok_Lab_Produtos\tmp_render"
$env:TMP = "F:\TikTok_Lab_Produtos\tmp_render"
$env:npm_config_cache = "F:\TikTok_Lab_Produtos\tmp_render\npm-cache"

# Build arguments array
$args = @(
  "render",
  $TemplateId,
  "--scale", $Scale.ToString(),
  "--gl", $Gl,
  "--concurrency", $Concurrency.ToString(),
  "--chrome-mode", $ChromeMode,
  "--output", $OutputPath
)

Write-Host "Iniciando render de: $TemplateId" -ForegroundColor Cyan
Write-Host "Comando: $env:COMPRESSIONARGS" -ForegroundColor White

# Run remotion render
& "F:\TikTok_Lab_Produtos\motor_vendas\node_modules\.bin\remotion" $args 2>&1

if (Test-Path $OutputPath) {
  $info = Get-Item $OutputPath
  Write-Host "SUCESSO: Arquivo criado em $OutputPath" -ForegroundColor Green
  Write-Host "Tamanho: $($info.Length) bytes" -ForegroundColor Green
} else {
  Write-Host "ERRO: Arquivo nao encontrado em $OutputPath" -ForegroundColor Red
}