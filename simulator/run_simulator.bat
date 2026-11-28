@echo off
chcp 65001 >nul
title ESP32 3-Room Simulator (broker.emqx.io + MySQL)
echo Dang khoi dong ESP32 3-Room Simulator...
python -u "%~dp0simulate_esp32.py"
pause
