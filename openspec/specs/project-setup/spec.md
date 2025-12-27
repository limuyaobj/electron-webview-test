# project-setup Specification

## Purpose
TBD - created by archiving change init-electron-project. Update Purpose after archive.
## Requirements
### Requirement: 项目目录结构
项目 SHALL 采用标准的 Electron 多进程目录结构,清晰分离主进程、预加载脚本和渲染进程代码。

#### Scenario: 目录结构创建
- **WHEN** 项目初始化时
- **THEN** 创建以下目录结构:
  - `src/main/` - 主进程源代码
  - `src/preload/` - 预加载脚本
  - `src/renderer/` - 渲染进程代码(React 应用)
  - `src/renderer/src/` - React 源代码
  - `out/` - 构建输出目录(生产环境)

#### Scenario: 入口文件位置
- **WHEN** 开发者查找入口文件
- **THEN** 所有入口文件位于:
  - `src/main/index.ts` - 主进程入口
  - `src/preload/index.ts` - 预加载脚本入口
  - `src/renderer/index.html` - 渲染进程 HTML 模板
  - `src/renderer/src/main.tsx` - React 应用入口

### Requirement: 依赖管理
项目 SHALL 使用 pnpm 作为包管理器,明确区分生产依赖和开发依赖。

#### Scenario: 生产依赖安装
- **WHEN** 安装运行时必需的依赖
- **THEN** 这些包被添加为生产依赖:
  - `electron` - Electron 框架
  - `react` - React UI 框架(版本 19)
  - `react-dom` - React DOM 渲染器(版本 19)
  - `react-router` - 路由库(版本 7)

#### Scenario: 开发依赖安装
- **WHEN** 安装构建和开发工具
- **THEN** 这些包被添加为开发依赖:
  - `electron-vite` - 构建工具
  - `typescript` - TypeScript 编译器
  - `@types/react` - React 类型定义
  - `@types/react-dom` - React DOM 类型定义
  - `vite` - Vite 核心依赖

#### Scenario: pnpm 配置
- **WHEN** 查看 package.json
- **THEN** packageManager 字段指定为 `pnpm@10.26.2+`

### Requirement: NPM 脚本
项目 SHALL 在 package.json 中提供便捷的 npm 脚本用于开发和构建。

#### Scenario: 开发脚本
- **WHEN** 开发者运行 `pnpm dev`
- **THEN** 启动开发环境,包括:
  - 启动 electron-vite 开发服务器
  - 启用热模块替换(HMR)
  - 自动编译 TypeScript
  - 启动 Electron 应用

#### Scenario: 构建脚本
- **WHEN** 开发者运行 `pnpm build`
- **THEN** 执行生产构建:
  - 编译所有 TypeScript 代码
  - 打包和优化渲染进程资源
  - 输出到 `out/` 目录
  - 生成可用于分发的应用文件

#### Scenario: 类型检查脚本
- **WHEN** 开发者运行 `pnpm type-check`
- **THEN** 执行 TypeScript 类型检查,不生成文件

