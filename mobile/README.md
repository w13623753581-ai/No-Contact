# 断联守护者 - Android 移动版

这是一个基于 Capacitor 的 Android 移动应用。

## 功能特点

- 原生 Android 应用体验
- 支持离线使用
- 推送通知支持
- 触屏优化交互
- 支持 APK 直接安装

## 系统要求

- Android 7.0 (API 24) 及以上版本
- 至少 50MB 存储空间

## 安装说明

### 方式一：APK 文件安装（推荐）

1. 下载 `NoContactGuardian-v0.1.0.apk`
2. 在手机上打开 APK 文件
3. 按照提示完成安装
4. 首次打开会下载应用资源（需要网络）

### 方式二：从源码编译

1. 安装 Android Studio
2. 克隆项目并打开 `mobile/android` 目录
3. 连接手机（开启 USB 调试）
4. 点击运行按钮

## 使用说明

- 首次打开需要联网下载资源
- 支持离线模式（部分功能受限）
- 可添加到手机桌面（类似原生应用）
- 支持推送通知提醒

## 技术栈

- 前端：Next.js 14 + React 18 + TypeScript
- 移动框架：Capacitor 6.0
- 原生：Android (Kotlin/Java)

## 开发者

### 环境要求

- Node.js 18+
- Android Studio
- JDK 17+
- Android SDK

### 开发步骤

1. 安装依赖：
   ```bash
   cd mobile
   npm install
   ```

2. 同步到 Android：
   ```bash
   npm run sync
   ```

3. 在 Android Studio 中开发：
   ```bash
   npm run open:android
   ```

4. 编译调试版本：
   ```bash
   npm run build:android
   ```

5. 编译发布版本：
   ```bash
   npm run build:release
   ```

### 生成签名 APK

1. 创建签名密钥：
   ```bash
   keytool -genkey -v -keystore release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias nocontact-guardian
   ```

2. 配置签名信息到 `mobile/android/gradle.properties`

3. 构建签名 APK：
   ```bash
   npm run build:release
   ```

## 隐私政策

本应用不会收集任何个人数据。所有数据存储在本地设备上。如需同步到云端，会明确征求用户同意。

## 权限说明

- **网络权限**：用于加载应用资源和数据同步
- **通知权限**：用于发送重要提醒通知
- **振动权限**：用于触觉反馈

## 许可证

MIT License

## 联系方式

如有问题，请通过应用内反馈功能或 GitHub Issues 联系我们。
