@echo off
REM Abre o Relma em tela cheia, ja com a camera, num perfil do Chrome so para ele.
REM Dica: o mais simples e instalar o app pelo Chrome (botao "Instalar" no topo do Relma).
set "URL=https://gustavosunidos27.github.io/Relma/#auto"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" (
  echo Nao encontrei o Google Chrome. Instale o Chrome e tente de novo.
  pause
  exit /b
)
start "" "%CHROME%" --user-data-dir="%LocalAppData%\Relma\perfil-chrome" --no-first-run --start-fullscreen --autoplay-policy=no-user-gesture-required --use-fake-ui-for-media-stream --app="%URL%"
