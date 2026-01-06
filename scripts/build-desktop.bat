@echo off
REM 构建 Windows 桌面版

echo 🚀 开始构建 Windows 桌面版...

REM 检查 Rust 环境
where cargo >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到 Rust 环境，请先安装 Rust：
    echo    https://rustup.rs/
    exit /b 1
)

REM 安装 Tauri CLI
where tauri >nul 2>&1
if errorlevel 1 (
    echo 📦 安装 Tauri CLI...
    cargo install tauri-cli
)

REM 构建 Next.js
echo 🔨 构建 Next.js 应用...
cd /d "%~dp0\.."
call npm run build

REM 复制构建产物到 desktop 目录
echo 📋 复制构建产物...
rmdir /s /q desktop\dist 2>nul
mkdir desktop\dist
xcopy /e /i .next desktop\dist\.next >nul
xcopy public\* desktop\dist\ >nul 2>nul

REM 构建 Tauri
cd desktop
echo 🏗️ 构建 Tauri 应用...
cargo tauri build --bundles msi

echo ✅ 构建完成！
echo 📦 输出文件位置：desktop\target\release\bundle\

if exist desktop\target\release\bundle\ (
    dir desktop\target\release\bundle\
)
