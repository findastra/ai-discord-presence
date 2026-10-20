@echo off
rem Opens the owner controls. Start in the panel is required before any Discord login.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 24 or later is needed: https://nodejs.org/en/download & pause & exit /b 1)
node discord-tower\ask-astra-bot\panel-server-20261019.mjs
pause
