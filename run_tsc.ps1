Set-Location "F:\TikTok_Lab_Produtos\motor_vendas"
$env:TEMP = "F:\TikTok_Lab_Produtos\tmp_render"
$env:TMP = "F:\TikTok_Lab_Produtos\tmp_render"
$env:npm_config_cache = "F:\TikTok_Lab_Produtos\tmp_render\npm-cache"
& npx tsc --noEmit
