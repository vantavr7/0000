@echo off
setlocal
title CapCut course -> GitHub upload
echo.
echo === CapCut course: GitHub par upload ===
echo Is file ko us ZIP ke SAATH ek hi folder me rakho (CapCut-Course-OPEN-Full.zip ya LOCKED).
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo Git install nahi hai. Pehle https://git-scm.com/download/win se Git install karo, phir ye file dobara chalao.
  pause & exit /b 1
)
set "ZIP="
for %%F in ("%~dp0CapCut-Course-*.zip") do set "ZIP=%%F"
if "%ZIP%"=="" (
  echo ZIP file nahi mili. ZIP ko is file ke bagal me rakho.
  pause & exit /b 1
)
echo ZIP mili: %ZIP%
set "WORK=%~dp0site_upload"
if exist "%WORK%" rmdir /s /q "%WORK%"
echo ZIP khol raha hoon (thoda time lagega)...
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%ZIP%' -DestinationPath '%WORK%' -Force"
if errorlevel 1 ( echo ZIP kholne me dikkat. & pause & exit /b 1 )
cd /d "%WORK%"
git init -q
git config http.postBuffer 524288000
git config user.name "vantavr7"
git config user.email "vantavr7@users.noreply.github.com"
git add -A
git commit -q -m "CapCut course site"
git branch -M main
git remote add origin https://github.com/vantavr7/capcut-course.git
echo.
echo Ab GitHub par bhej raha hoon. Agar login ki window khule to GitHub se Sign in karo.
git push -u origin main --force
if errorlevel 1 ( echo. & echo Push fail hua. Upar ka error screenshot bhej do. & pause & exit /b 1 )
echo.
echo Ho gaya! Ab GitHub me Settings - Pages - Branch main / root - Save karo.
echo Link: https://vantavr7.github.io/capcut-course/
pause
