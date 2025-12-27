# Change: 初始化 Electron + React + TypeScript 项目

## Why
当前项目是一个空白的 Electron 项目框架,需要建立完整的开发环境,包括 TypeScript 配置、React UI 框架集成、以及使用 electron-vite 作为构建工具。这将为后续的 WebView 功能开发提供坚实的基础架构。

## What Changes
- **项目结构**: 建立标准的 Electron 项目目录结构,包含主进程、渲染进程和预加载脚本
- **TypeScript**: 安装并配置最新版本的 TypeScript,包括主进程和渲染进程的 tsconfig.json
- **React 集成**: 集成 React 19 和对应的路由库(React Router v7),配置渲染进程 UI 框架
- **构建工具**: 使用 electron-vite 进行开发环境构建和打包配置
- **依赖管理**: 使用 pnpm 管理所有项目依赖
- **开发体验**: 配置热更新、TypeScript 类型检查、开发工具集成

## Impact
- Affected specs:
  - `project-setup` - 新增:项目基础架构和目录结构
  - `typescript-config` - 新增:TypeScript 配置和编译选项
  - `react-ui` - 新增:React UI 框架集成和路由
  - `build-tooling` - 新增:electron-vite 构建配置
- Affected code:
  - 所有新增文件(整个项目代码库)
  - package.json - 添加所有必需的依赖和脚本
  - tsconfig files - TypeScript 编译配置
  - electron.vite.config.ts - 构建工具配置

## Breaking Changes
无(新项目初始化)
