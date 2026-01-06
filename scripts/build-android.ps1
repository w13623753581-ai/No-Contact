#!/bin/bash
# 构建 Android 移动版 APK

set -e

echo "🚀 开始构建 Android 移动版..."

# 检查 Node.js 环境
if ! command -v node &> /dev/null; then
    echo "❌ 未检测到 Node.js 环境，请先安装 Node.js 18+"
    exit 1
fi

# 检查 Java 环境
if ! command -v java &> /dev/null; then
    echo "❌ 未检测到 Java 环境，请先安装 JDK 17+"
    echo "   https://adoptium.net/"
    exit 1
fi

# 检查 Android SDK
if [ -z "$ANDROID_HOME" ]; then
    echo "⚠️ 未检测到 ANDROID_HOME 环境变量"
    echo "   请确保已安装 Android Studio 并配置 ANDROID_HOME"
    echo "   示例：export ANDROID_HOME=\$HOME/Android/Sdk"
fi

# 安装移动端依赖
echo "📦 安装移动端依赖..."
cd "$(dirname "$0")/../mobile"
npm install

# 构建 Next.js
echo "🔨 构建 Next.js 应用..."
cd "$(dirname "$0")/.."
npm run build

# 同步到 Capacitor
echo "🔄 同步到 Capacitor..."
cd mobile
npx cap sync android

# 构建 Android APK
echo "🏗️ 构建 Android APK..."
cd android
chmod +x ./gradlew 2>/dev/null || true
./gradlew assembleDebug

echo "✅ 构建完成！"
echo "📦 APK 输出位置：mobile/android/app/build/outputs/apk/debug/"

# 显示 APK 文件
ls -lh mobile/android/app/build/outputs/apk/debug/*.apk 2>/dev/null || echo "APK 文件在 mobile/android/app/build/outputs/apk/debug/"
