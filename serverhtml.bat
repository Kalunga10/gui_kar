@echo off
chcp 65001 >nul
title API MET GO - Painel Coletor Local

cd /d "%~dp0"

set "PORTA=5050"
set "PAGINA=index.html"

where python >nul 2>nul
if %errorlevel% equ 0 (
    echo Iniciando servidor HTTP em http://127.0.0.1:%PORTA%/%PAGINA%
    start "" cmd /c "timeout /t 1 /nobreak >nul && start "" "http://127.0.0.1:%PORTA%/%PAGINA%""
    python -m http.server %PORTA% --bind 127.0.0.1
    goto :fim
)

where py >nul 2>nul
if %errorlevel% equ 0 (
    echo Iniciando servidor HTTP em http://127.0.0.1:%PORTA%/%PAGINA%
    start "" cmd /c "timeout /t 1 /nobreak >nul && start "" "http://127.0.0.1:%PORTA%/%PAGINA%""
    py -m http.server %PORTA% --bind 127.0.0.1
    goto :fim
)

where npx >nul 2>nul
if %errorlevel% equ 0 (
    echo Python nao encontrado. Iniciando via npx serve na porta %PORTA%...
    start "" cmd /c "timeout /t 2 /nobreak >nul && start "" "http://127.0.0.1:%PORTA%/%PAGINA%""
    npx --yes serve -l %PORTA% .
    goto :fim
)

echo ERRO: Nenhum servidor local encontrado (Python ou Node/npx).
echo Instale o Python e adicione ao PATH para rodar este .bat.
pause

:fim