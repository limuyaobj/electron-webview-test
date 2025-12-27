# Project Context

## Purpose
这是一个 Electron WebView 测试项目,用于探索和测试 Electron 中的 WebView 功能。项目旨在提供一个实验环境,用于学习和理解如何在 Electron 应用中集成和使用 WebView 组件。

## Tech Stack
- **Node.js** - JavaScript 运行环境
- **Electron** - 跨平台桌面应用框架
- **JavaScript/TypeScript** - 主要开发语言
- **pnpm** - 包管理器 (v10.26.2+)

## Project Conventions

### Code Style
- 使用现代 JavaScript (ES6+) 特性
- 优先考虑简洁性和可读性
- 遵循 Electron 官方最佳实践

### Architecture Patterns
- 主进程 (Main Process) 和渲染进程 (Renderer Process) 分离
- 使用 IPC (Inter-Process Communication) 进行进程间通信
- WebView 隔离策略遵循安全最佳实践

### Testing Strategy
- 目前项目处于初始化阶段,测试策略待定义
- 未来可能包含单元测试、集成测试和端到端测试

### Git Workflow
- 主分支: `main`
- 提交信息使用约定式提交格式 (Conventional Commits)
  - `feat:` - 新功能
  - `fix:` - Bug 修复
  - `chore:` - 构建/工具链配置更新
  - `docs:` - 文档更新

## Domain Context
Electron 应用开发涉及以下核心概念:
- **主进程**: 运行 Node.js,管理应用生命周期和系统交互
- **渲染进程**: 运行 Web 页面,每个 WebView 或 BrowserWindow 有独立的渲染进程
- **预加载脚本**: 在渲染进程中加载,在 Web 页面之前执行,提供安全的 API 暴露机制
- **上下文隔离 (Context Isolation)**: 安全特性,隔离预加载脚本和 Web 页面
- **WebView**: 嵌入式浏览器组件,用于加载外部内容

## Important Constraints
- 必须遵循 Electron 安全最佳实践,特别是:
  - 禁用 Node.js 集成在渲染进程中 (nodeIntegration: false)
  - 启用上下文隔离 (contextIsolation: true)
  - 使用预加载脚本安全地暴露 API
- WebView 内容必须来自可信源或实施适当的内容安全策略 (CSP)

## External Dependencies
- **Electron**: 桌面应用框架 (待添加到 package.json)
- 可能的依赖项 (待定义):
  - 构建工具 (如 electron-builder)
  - 开发工具 (如 electron-devtools-installer)
  - 测试框架 (如 Spectron 或 Playwright)
