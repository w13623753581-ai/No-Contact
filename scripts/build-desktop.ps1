#!/bin/bash
# 构建 Windows 桌面版

set -e

echo "🚀 开始构建 Windows 桌面版..."

# 检查 Rust 环境
if ! command -v cargo &> /dev/null; then
    echo "❌ 未检测到 Rust 环境，请先安装 Rust："
    echo "   https://rustup.rs/"
    exit 1
fi

# 安装 Tauri CLI
if ! command -v tauri &> /dev/null; then
    echo "📦 安装 Tauri CLI..."
    cargo install tauri-cli
fi

# 构建 Next.js
echo "🔨 构建 Next.js 应用..."
cd "$(dirname "$0")/.."
npm run build

# 复制构建产物到 desktop 目录
echo "📋 复制构建产物..."
rm -rf desktop/dist
mkdir -p desktop/dist
cp -r .next desktop/dist/
cp -r public/* desktop/dist/ 2>/dev/null || true

# 构建 Tauri
cd desktop
echo "🏗️ 构建 Tauri 应用..."
cargo tauri build --bundles msi

echo "✅ 构建完成！"
echo "📦 输出文件位置：desktop/target/release/bundle/"

# 显示输出文件
ls -la desktop/target/release/bundle/ 2>/dev/null || echo "构建产物在 desktop/target/release/bundle/"
