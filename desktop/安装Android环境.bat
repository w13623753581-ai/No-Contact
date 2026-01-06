@echo off
chcp 65001 >nul
echo ============================================
echo 断联守护者 - Android 开发环境安装
echo ============================================
echo.

echo [1/5] 检查 Java...
java -version >nul 2>&1
if errorlevel 1 (
    echo   ✗ Java 未安装
    echo   下载地址: https://www.oracle.com/java/technologies/downloads/
    echo   推荐: JDK 17
    goto :end
) else (
    echo   ✓ Java 已安装
)

echo.
echo [2/5] 检查 Android SDK...
if exist "%ANDROID_HOME%\cmdline-tools\latest\bin\/sdkmanager.bat" (
    echo   ✓ Android SDK 已安装
) else (
    echo   ✗ Android SDK 未安装
    echo   下载地址: https://developer.android.com/studio
    echo   安装后需要设置环境变量 ANDROID_HOME
)

echo.
echo [3/5] 安装 Rust Android 目标...
rustup target list | findstr android >nul
if errorlevel 1 (
    echo   安装 android 目标...
    rustup target add aarch64-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
) else (
    echo   ✓ Android 目标已安装
)

echo.
echo [4/5] 安装 Tauri Android 依赖...
cargo install tauri-cli --version "^2.0.0"
cargo tauri android init

echo.
echo [5/5] 配置项目...
echo 检查 android/build.gradle 和 android/app/build.gradle

echo.
echo ============================================
echo 安装完成！继续执行：
echo   cargo tauri android build
echo ============================================

:end
pause
