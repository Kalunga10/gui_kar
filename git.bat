@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "C:\api_met_ui" || exit /b 1

set "GIT_EXE=git"
if exist "%ProgramFiles%\Git\cmd\git.exe" set "GIT_EXE=%ProgramFiles%\Git\cmd\git.exe"

set "REMOTE_URL=https://github.com/Kalunga10/gui_kar.git"

if not exist ".git" (
  echo === A inicializar repositorio Git ===
  "%GIT_EXE%" init || exit /b 1
  "%GIT_EXE%" branch -M main || exit /b 1
)

"%GIT_EXE%" remote get-url origin >nul 2>&1
if errorlevel 1 (
  "%GIT_EXE%" remote add origin "%REMOTE_URL%" || exit /b 1
) else (
  "%GIT_EXE%" remote set-url origin "%REMOTE_URL%" || exit /b 1
)

echo === Estado ===
"%GIT_EXE%" status -s
echo.

set /p "MSG=Mensagem do commit: "
if "!MSG!"=="" set "MSG=atualizacao"
set "MSG=!MSG:"=!"

"%GIT_EXE%" add . || exit /b 1

"%GIT_EXE%" diff --cached --quiet
if %errorlevel% equ 0 (
  echo Nada novo para commitar.
) else (
  "%GIT_EXE%" commit -m "!MSG!" || exit /b 1
)

echo === Sincronizando com origin/main ===
"%GIT_EXE%" pull --rebase --autostash origin main
if errorlevel 1 (
  echo Falha no pull/rebase. Resolva os conflitos manualmente antes do push.
  pause
  exit /b 1
)

"%GIT_EXE%" push -u origin main
pause