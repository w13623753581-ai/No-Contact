# 断联守护者 - 跨平台打包方案

本项目采用 Next.js 14 + React 18 技术栈，支持一键打包为 **Web 端**、**Windows 桌面端** 和 **Android 移动端**。

## 📁 项目结构

```
no-contact-guardian-web/
├── src/                    # Next.js 源代码
├── public/                 # 静态资源（PWA 配置）
├── .next/                  # 构建产物
├── desktop/                # Tauri 桌面应用
│   ├── src-tauri/          # Tauri 源码
│   ├── icons/              # 应用图标
│   └── package.json
├── mobile/                 # Capacitor 移动应用
│   ├── android/            # Android 项目
│   ├── capacitor.config.ts # Capacitor 配置
│   └── package.json
├── scripts/                # 构建脚本
│   ├── build-desktop.bat   # Windows 构建脚本
│   └── build-android.bat   # Android 构建脚本
└── package.json
```

## 🚀 快速开始

### 1. 安装依赖

```bash
cd no-contact-guardian-web
npm install
```

### 2. 开发模式

**Web 端开发：**
```bash
npm run dev
# 访问 http://localhost:3000
```

**Windows 桌面开发：**
```bash
# 先安装 Rust
cargo install tauri-cli
cd desktop
npm run dev
```

**Android 移动开发：**
```bash
cd mobile
npm install
npx cap sync android
npm run open:android
# 在 Android Studio 中运行
```

## 📦 构建发布

### 构建 Windows 桌面版

**方式一：使用构建脚本（推荐）**
```bash
scripts\build-desktop.bat
```

**方式二：手动构建**
```bash
# 1. 构建 Next.js
npm run build

# 2. 复制构建产物
mkdir -p desktop/dist
cp -r .next desktop/dist/

# 3. 构建 Tauri
cd desktop
cargo install tauri-cli
cargo tauri build --bundles msi
```

**输出位置：** `desktop/target/release/bundle/`
- `NoContactGuardian_0.1.0_x64.msi` - Windows 安装包
- `NoContactGuardian_0.1.0_x64.en-US.msi` - 英文版安装包

### 构建 Android 移动版

**方式一：使用构建脚本（推荐）**
```bash
scripts\build-android.bat
```

**方式二：手动构建**
```bash
# 1. 安装移动端依赖
cd mobile
npm install

# 2. 构建 Next.js
cd ..
npm run build

# 3. 同步到 Capacitor
cd mobile
npx cap sync android

# 4. 构建 APK
cd android
./gradlew assembleDebug
```

**输出位置：** `mobile/android/app/build/outputs/apk/debug/`
- `app-debug.apk` - 调试版 APK（可直接安装）

### 构建 Web 端

```bash
npm run build
```

**输出位置：** `.next/static/`

## 🛠️ 环境要求

### 通用依赖
- **Node.js** 18+
- **Git**

### Windows 桌面端额外依赖
- **Rust** 1.70+
  ```bash
  # 安装地址：https://rustup.rs/
  ```
- **Windows SDK**
  ```bash
  # 通过 Visual Studio Installer 安装
  # 或：https://developer.microsoft.com/en-us/windows/downloads/windows-sdk/
  ```
- **WebView2** 运行时
  ```bash
  # Windows 11 已内置，Windows 10 需要单独安装
  # 下载地址：https://developer.microsoft.com/en-us/microsoft-edge/webview2/
  ```

### Android 移动端额外依赖
- **JDK** 17+
  ```bash
  # 下载地址：https://adoptium.net/
  ```
- **Android Studio**
  ```bash
  # 下载地址：https://developer.android.com/studio
  ```
- **Android SDK**
  ```bash
  # 通过 Android Studio SDK Manager 安装
  # 需要安装：
  # - Android SDK Platform 34
  # - Android SDK Build-Tools
  # - Android SDK Command-line Tools
  ```

## 📱 PWA 配置

项目已配置 PWA（渐进式 Web 应用），支持：

- ✅ 可安装到桌面/手机
- ✅ 离线访问
- ✅ 推送通知
- ✅ 后台同步

### PWA 文件说明

| 文件 | 说明 |
|------|------|
| `public/manifest.json` | PWA 清单文件 |
| `public/sw.js` | Service Worker（离线缓存） |
| `public/offline.html` | 离线页面 |
| `public/registerSW.js` | Service Worker 注册脚本 |

### 测试 PWA

1. 本地运行：`npm run dev`
2. 打开浏览器控制台（F12）
3. 检查 Application → Service Workers 是否已注册
4. 检查 Manifest 是否正确加载

## 🔧 常见问题

### Q1: Tauri 构建失败

**错误：`error: failed to run custom build command`**

**解决方案：**
```bash
# 1. 安装 C++ 构建工具
winget install Microsoft.VisualStudio.2022.BuildTools

# 2. 或通过 Visual Studio Installer 安装 "Desktop development with C++"

# 3. 重启终端后重新构建
```

### Q2: Android 构建失败

**错误：`ANDROID_HOME is not set`**

**解决方案：**
```bash
# 1. 打开 Android Studio → SDK Manager
# 2. 复制 SDK 路径（通常在 C:\Users\<用户名>\AppData\Local\Android\Sdk）

# 2. 设置环境变量
set ANDROID_HOME=C:\Users\<用户名>\AppData\Local\Android\Sdk
set PATH=%PATH%;%ANDROID_HOME%\platform-tools
```

### Q3: 桌面端空白页面

**解决方案：**
```bash
# 1. 检查控制台错误
# 2. 确认 .next 文件夹已复制到 desktop/dist/
# 3. 检查路径配置是否正确
```

### Q4: Android APK 无法安装

**错误：`INSTALL_FAILED_VERIFICATION_FAILURE`**

**解决方案：**
```bash
# 1. 允许安装未知来源应用
# 2. 禁用 Play 保护验证（设置 → 安全 → Play 保护验证）

# 或通过 USB 调试安装：
adb install mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

## 📊 技术方案对比

| 特性 | Tauri (桌面) | Capacitor (移动) | PWA (Web) |
|------|-------------|-----------------|-----------|
| **包大小** | 5-10 MB | 30-50 MB | < 1 MB |
| **离线支持** | ✅ 完全离线 | ✅ 完全离线 | ⚠️ 部分离线 |
| **原生功能** | ✅ 系统 API | ✅ 所有原生 API | ⚠️ 有限 |
| **开发难度** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| **安装包格式** | .exe / .msi | .apk / .aab | 无需安装 |
| **更新方式** | 重新安装 | 重新安装 | 热更新 |

## 🎯 推荐使用场景

| 场景 | 推荐方案 |
|------|----------|
| 日常使用 | PWA（添加到桌面） |
| 离线使用 | Windows 桌面端 / Android APK |
| 分享给他人 | Windows 安装包 / Android APK |
| 快速访问 | 浏览器打开网页 |

## 📝 版本发布流程

### 1. 更新版本号

在以下文件更新版本号：
- `desktop/package.json`
- `mobile/package.json`
- `desktop/src-tauri/Cargo.toml`

### 2. 构建所有平台

```bash
# 构建 Web
npm run build

# 构建 Windows
scripts\build-desktop.bat

# 构建 Android
scripts\build-android.bat
```

### 3. 测试验证

- [ ] Windows 安装运行正常
- [ ] Android APK 安装运行正常
- [ ] PWA 可正常安装和使用
- [ ] 离线功能正常

### 4. 发布分发

- **Windows**: 上传 MSI 到官网/GitHub Releases
- **Android**: 上传 APK 到 Google Play / 官网
- **Web**: 部署到 Vercel / 服务器

## 🔐 签名配置

### Windows 签名（可选）

```bash
# 使用证书签名
signtool sign /f certificate.pfx /p password /tr http://timestamp.digicert.com /td sha256 /fd sha256 NoContactGuardian.exe
```

### Android 签名（发布版必需）

1. 创建签名密钥：
```bash
keytool -genkey -v -keystore release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias nocontact-guardian
```

2. 配置 `mobile/android/gradle.properties`：
```properties
RELEASE_STORE_FILE=release-keystore.jks
RELEASE_STORE_PASSWORD=your_password
RELEASE_KEY_ALIAS=nocontact-guardian
RELEASE_KEY_PASSWORD=your_password
```

## 📞 技术支持

如遇到问题，请：

1. 查看 [常见问题](#-常见问题)
2. 搜索 GitHub Issues
3. 创建新的 Issue 描述问题

## 📄 许可证

MIT License

## 🙏 致谢

- [Next.js](https://nextjs.org/) - React 框架
- [Tauri](https://tauri.app/) - 桌面应用框架
- [Capacitor](https://capacitorjs.com/) - 移动应用框架
- [Ant Design](https://ant.design/) - UI 组件库
