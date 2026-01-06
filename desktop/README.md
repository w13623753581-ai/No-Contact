# 断联守护者 - Windows 桌面版

这是一个基于 Tauri 的 Windows 桌面应用。

## 功能特点

- 原生 Windows 桌面体验
- 体积小巧（仅 5-10MB）
- 支持离线使用
- 系统托盘支持

## 系统要求

- Windows 10 及以上版本
- 至少 100MB 磁盘空间

## 安装说明

1. 下载 `NoContactGuardian-Setup-x64.exe`
2. 双击运行安装程序
3. 按照安装向导完成安装
4. 安装完成后，在桌面或开始菜单中找到"断联守护者"并启动

## 使用说明

- 首次启动会下载必要资源（如果选择离线模式）
- 支持最小化到系统托盘
- 右键托盘图标可退出应用

## 技术栈

- 前端：Next.js 14 + React 18 + TypeScript
- 桌面框架：Tauri 2.0
- 构建工具：Rust + Cargo

## 开发者

### 环境要求

- Rust 1.70+
- Node.js 18+
- Windows SDK

### 开发步骤

1. 安装依赖：
   ```bash
   npm install
   cargo install tauri-cli
   ```

2. 开发模式：
   ```bash
   npm run dev:desktop
   ```

3. 打包发布：
   ```bash
   npm run build:desktop
   ```

## 隐私政策

本应用不会收集任何个人数据。所有数据存储在本地设备上。

## 许可证

MIT License

## 联系方式

如有问题，请通过应用内反馈功能联系我们。
