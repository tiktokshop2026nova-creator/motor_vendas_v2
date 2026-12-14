@echo off
setlocal
cd /d "F:\TikTok_Lab_Produtos\motor_vendas"

set "TEMP=F:\TikTok_Lab_Produtos\tmp_render"
set "TMP=F:\TikTok_Lab_Produtos\tmp_render"
set "npm_config_cache=F:\TikTok_Lab_Produtos\tmp_render\npm-cache"

call node_modules\.bin\remotion render TemplateBase5050 --scale 0.5 --gl angle --concurrency 2 --chrome-mode headless-shell --output "F:\TikTok_Lab_Produtos\motor_vendas\renders\template_base_5050_v1.mp4"

if exist "F:\TikTok_Lab_Produtos\motor_videos\renders\template_base_5050_v1.mp4" (
    echo SUCESSO: Arquivo criado
    dir "F:\TikTok_Lab_Produtos\motor_vendas\renders\template_base_5050_v1.mp4"
) else (
    echo ERRO: Arquivo nao encontrado
)
endlocal