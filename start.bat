@echo off
title EnvY Shop Launcher
color 0A

echo ========================================
echo    EnvY Shop - Запуск приложения
echo ========================================
echo.

:: ============================================
:: 1. ПРОВЕРКА ОКРУЖЕНИЯ
:: ============================================
echo [1/5] Проверка окружения...

:: Проверка наличия OpenServer
if not exist "C:\OpenServer\OpenServer.exe" (
    echo [ОШИБКА] OpenServer не найден по пути C:\OpenServer\
    echo Укажите правильный путь в файле start.bat
    pause
    exit /b 1
)

:: Проверка наличия Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ОШИБКА] Node.js не установлен или не добавлен в PATH
    echo Скачайте Node.js с https://nodejs.org/
    pause
    exit /b 1
)

:: Проверка наличия npm
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ОШИБКА] npm не найден
    pause
    exit /b 1
)

echo [OK] Проверка пройдена
echo.

:: ============================================
:: 2. ЗАПУСК OPENSERVER
:: ============================================
echo [2/5] Запуск OpenServer...
cd /d C:\OpenServer
start "" "OpenServer.exe"

:: Ожидаем запуска OpenServer
echo Ожидание запуска OpenServer...
timeout /t 5 /nobreak >nul

:: Проверяем, запустился ли OpenServer
tasklist | find "OpenServer.exe" >nul
if %errorlevel% neq 0 (
    echo [ПРЕДУПРЕЖДЕНИЕ] OpenServer, возможно, не запустился
    echo Проверьте вручную и нажмите любую клавишу для продолжения...
    pause >nul
) else (
    echo [OK] OpenServer запущен
)
echo.

:: ============================================
:: 3. ПРОВЕРКА ПУТЕЙ
:: ============================================
echo [3/5] Проверка путей проекта...

set PROJECT_PATH=C:\OpenServer\domains\envy-shop.local
set FRONTEND_PATH=%PROJECT_PATH%\frontend

if not exist "%FRONTEND_PATH%" (
    echo [ОШИБКА] Папка фронтенда не найдена: %FRONTEND_PATH%
    echo Убедитесь, что проект находится в C:\OpenServer\domains\envy-shop.local
    pause
    exit /b 1
)

if not exist "%FRONTEND_PATH%\package.json" (
    echo [ОШИБКА] package.json не найден в %FRONTEND_PATH%
    echo Убедитесь, что фронтенд установлен корректно
    pause
    exit /b 1
)

echo [OK] Пути проверены
echo.

:: ============================================
:: 4. УСТАНОВКА ЗАВИСИМОСТЕЙ (при необходимости)
:: ============================================
echo [4/5] Проверка зависимостей...

cd /d "%FRONTEND_PATH%"

:: Проверяем наличие node_modules
if not exist "%FRONTEND_PATH%\node_modules" (
    echo Установка зависимостей npm (первый запуск)...
    echo Это может занять несколько минут...
    call npm install
    if %errorlevel% neq 0 (
        echo [ОШИБКА] Ошибка при установке зависимостей
        pause
        exit /b 1
    )
    echo [OK] Зависимости установлены
) else (
    echo [OK] Зависимости уже установлены
)
echo.

:: ============================================
:: 5. ЗАПУСК FRONTEND
:: ============================================
echo [5/5] Запуск React приложения...

:: Закрываем старые процессы на порту 3000
echo Проверка порта 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do (
    echo Закрытие процесса на порту 3000 (PID: %%a)...
    taskkill /PID %%a /F >nul 2>nul
)

:: Запускаем React в новом окне
echo Запуск React сервера разработки...
start "EnvY Shop - Frontend" cmd /k "cd /d %FRONTEND_PATH% && echo ======================================== && echo    Запуск React сервера && echo ======================================== && echo. && npm start"

:: Ожидаем запуска React
echo Ожидание запуска сервера...
timeout /t 8 /nobreak >nul

:: ============================================
:: 6. ОТКРЫТИЕ БРАУЗЕРА
:: ============================================
echo.
echo ========================================
echo    Приложение запущено!
echo ========================================
echo.
echo    Frontend:  http://localhost:3000
echo    Backend:   http://envy-shop.local/backend/api
echo    phpMyAdmin: http://localhost/openserver/phpmyadmin/
echo.
echo ========================================
echo.
echo Открытие браузера...

:: Пытаемся открыть в разных браузерах
start "" "http://localhost:3000" 2>nul
if %errorlevel% neq 0 (
    start chrome "http://localhost:3000" 2>nul
)
if %errorlevel% neq 0 (
    start firefox "http://localhost:3000" 2>nul
)

echo.
echo ========================================
echo    Для остановки закройте окно с React
echo    Или нажмите Ctrl+C в этом окне
echo ========================================
echo.

pause