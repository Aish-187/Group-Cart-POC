@echo off
echo Starting Group Cart Backend...
cd /d "%~dp0group-cart-backend"
mvn spring-boot:run
pause
