@echo off

:: Change to the directory where the script is located
cd %~dp0

:: Configure the oracle instant client env variable (relative path)
set PATH=%PATH%;%~dp0..\instantclient-basiclite-windows.x64-19.20.0.0.0dbru\instantclient_19_20

:: Start Node application
node server.js

exit /b 0
