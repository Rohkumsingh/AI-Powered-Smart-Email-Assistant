@echo off
setlocal

cd /d D:\TimePass\Smart_Email_Assistant\backend
start "Smart Email Assistant - Backend" cmd /k "set OPENAI_API_KEY=%OPENAI_API_KEY% && mvn spring-boot:run"

cd /d D:\TimePass\Smart_Email_Assistant\frontend
start "Smart Email Assistant - Frontend" cmd /k "npm run dev"

endlocal
