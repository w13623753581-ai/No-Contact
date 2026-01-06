@echo off
REM 构建 Android 移动版 APK

echo 🚀 开始构建 Android 移动版...

REM 检查 Node.js 环境
where node >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 Node.js 环境，请先安装 Node.js 18+
    exit /b 1
)

REM 检查 Java 环境
where java >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 Java 环境，请先安装 JDK 17+
    echo    https://adoptium.net/
    exit /b 1
)

REM 检查 Android SDK
if "%ANDROID_HOME%"=="" (
    echo ⚠️ 未检测到 ANDROID_HOME 环境变量
    echo    请确保已安装 Android Studio 并配置 ANDROID_HOME
)

REM 安装移动端依赖
echo 📦 安装移动端依赖...
cd /d "%~dp0\..\mobile"
call npm install
if errorlevel 1 (
    echo ❌ 依赖安装失败
    exit /b 1
)

REM 构建 Next.js
echo 🔨 构建 Next.js 应用...
cd /d "%~dp0\.."
call npm run build
if errorlevel 1 (
    echo ❌ Next.js 构建失败
    exit /b 1
)

REM 同步到 Capacitor
echo 🔄 同步到 Capacitor...
cd mobile
npx cap sync android
if errorlevel 1 (
    echo ❌ Capacitor 同步失败
    exit /b 1
)

REM 构建 Android APK
echo 🏗️ 构建 Android APK...
cd android
call gradlew.bat assembleDebug
if errorlevel 1 (
    echo ❌ Android 构建失败
    exit /b 1
)

echo ✅ 构建完成！
echo 📦 APK 输出位置：mobile\android\app\build\outputs\apk\debug\

if exist mobile\android\app\build\outputs\apk\debug\*.apk (
    dir mobile\android\app\build\outputs\apk\debug\*.apk
) else (
    echo APK 文件在 mobile\android\app\build\outputs\apk\debug\
)
