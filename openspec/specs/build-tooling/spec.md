# build-tooling Specification

## Purpose
TBD - created by archiving change init-electron-project. Update Purpose after archive.
## Requirements
### Requirement: electron-vite 配置
项目 SHALL 使用 electron-vite 作为构建工具,配置主进程、预加载脚本和渲染进程的构建流程。

#### Scenario: 配置文件创建
- **WHEN** 项目初始化
- **THEN** 创建 `electron.vite.config.ts` 配置文件

#### Scenario: electron-vite 版本
- **WHEN** 安装开发依赖
- **THEN** electron-vite 版本为最新稳定版(^5.0.0)

### Requirement: 主进程构建配置
electron-vite SHALL 正确配置主进程的编译和开发服务器。

#### Scenario: main 进程配置
- **WHEN** 查看 electron.vite.config.ts 的 main 配置
- **THEN** 包含:
  - `entry: 'src/main/index.ts'` - 主进程入口文件
  - `build: { rollupOptions: { ... } }` - Rollup 打包选项
  - `resolve: { alias }` - 路径别名配置
    - `@main`: 指向主进程代码目录
    - `@preload`: 指向预加载脚本目录
  - TypeScript 编译选项(通过插件)

#### Scenario: 主进程开发模式
- **WHEN** 运行 `pnpm dev`
- **THEN** electron-vite:
  - 监听 src/main/ 目录的文件变化
  - 重新编译修改的 TypeScript 文件
  - 自动重启 Electron 主进程

#### Scenario: 主进程生产构建
- **WHEN** 运行 `pnpm build`
- **THEN** electron-vite:
  - 编译主进程 TypeScript 为 JavaScript
  - 输出到 `out/main/` 目录
  - 优化代码体积(混淆、压缩)

### Requirement: 预加载脚本构建配置
electron-vite SHALL 正确配置预加载脚本的编译。

#### Scenario: preload 进程配置
- **WHEN** 查看 electron.vite.config.ts 的 preload 配置
- **THEN** 包含:
  - `entry: 'src/preload/index.ts'` - 预加载脚本入口
  - 类似主进程的 TypeScript 编译配置
  - 支持上下文隔离的类型检查
  - `resolve: { alias }` - 路径别名配置
    - `@main`: 指向主进程代码目录
    - `@preload`: 指向预加载脚本目录

#### Scenario: 预加载脚本开发模式
- **WHEN** 修改预加载脚本文件
- **THEN** electron-vite:
  - 监听 src/preload/ 目录
  - 重新编译并重载渲染进程

#### Scenario: 预加载脚本生产构建
- **WHEN** 运行生产构建
- **THEN** 输出到 `out/preload/` 目录

### Requirement: 渲染进程构建配置
electron-vite SHALL 使用 Vite 构建渲染进程,提供快速的开发体验。

#### Scenario: renderer 进程配置
- **WHEN** 查看 electron.vite.config.ts 的 renderer 配置
- **THEN** 包含:
  - `root: src/renderer/` - 渲染进程根目录
  - `build: { rollupOptions: { input: index.html } }` - HTML 入口
  - `resolve: { alias }` - 路径别名配置
    - `@renderer`: 指向 `src/renderer/src/`
    - `@main`: 指向主进程代码目录(只读访问)
    - `@preload`: 指向预加载脚本目录(只读访问)
  - `server: { port }` - 开发服务器端口(可选)

#### Scenario: 渲染进程开发模式
- **WHEN** 运行 `pnpm dev`
- **THEN** electron-vite:
  - 启动 Vite 开发服务器
  - 启用热模块替换(HMR)
  - 支持 React Fast Refresh
  - 提供源码映射(Source Maps)

#### Scenario: 渲染进程生产构建
- **WHEN** 运行 `pnpm build`
- **THEN** electron-vite:
  - 使用 Vite 构建生产版本
  - 打包和优化所有资源(JS, CSS, assets)
  - 输出到 `out/renderer/` 目录
  - 生成哈希化的文件名(用于缓存)

### Requirement: 路径别名配置
构建工具 SHALL 支持多路径别名,为不同进程提供独立的导入路径。

#### Scenario: 主进程路径别名
- **WHEN** 在主进程代码中导入模块
- **THEN** 支持使用:
  - `@main/` 作为 `src/main/` 的别名
  - `@preload/` 作为 `src/preload/` 的别名
  - 例如: `import { createWindow } from '@main/window'`

#### Scenario: 预加载脚本路径别名
- **WHEN** 在预加载脚本中导入模块
- **THEN** 支持使用:
  - `@main/` 作为 `src/main/` 的别名
  - `@preload/` 作为 `src/preload/` 的别名
  - 例如: `import { exposeAPI } from '@preload/utils'`

#### Scenario: 渲染进程路径别名
- **WHEN** 在渲染进程代码中导入模块
- **THEN** 支持使用:
  - `@renderer/` 作为 `src/renderer/src/` 的别名
  - `@main/` 作为 `src/main/` 的别名(**仅用于类型导入**)
  - `@preload/` 作为 `src/preload/` 的别名(**仅用于类型导入**)
  - 例如: `import Button from '@renderer/components/Button'`
  - 例如: `import type { SomeType } from '@main/types'` (仅类型)
  - ⚠️ 禁止导入主进程或预加载脚本的运行时代码

#### Scenario: TypeScript 集成
- **WHEN** 使用路径别名
- **THEN** 各 tsconfig 包含对应的 paths 配置:
  - tsconfig.main.json: `"@main/*": ["./src/main/*"]`, `"@preload/*": ["./src/preload/*"]`
  - tsconfig.preload.json: `"@main/*": ["./src/main/*"]`, `"@preload/*": ["./src/preload/*"]`
  - tsconfig.renderer.json: `"@renderer/*": ["./src/renderer/src/*"]`, `"@main/*": ["./src/main/*"]`, `"@preload/*": ["./src/preload/*"]`
  - 确保 TypeScript 能正确解析所有别名
  - 注意: 渲染进程的 `@main/*` 和 `@preload/*` 应仅用于类型导入

### Requirement: 构建输出规范
electron-vite 生成的构建输出 SHALL 符合 Electron 应用打包要求。

#### Scenario: 输出目录结构
- **WHEN** 执行 `pnpm build` 后
- **THEN** out/ 目录结构为:
  - `out/main/index.js` - 主进程代码
  - `out/main/index.js.map` - 主进程源码映射
  - `out/preload/index.js` - 预加载脚本
  - `out/preload/index.js.map` - 预加载源码映射
  - `out/renderer/` - 渲染进程资源(包含 assets/ 和 index.html)

#### Scenario: package.json main 字段
- **WHEN** 构建完成后
- **THEN** package.json 的 `main` 字段指向:
  - 开发模式: `out/main/index.js`(构建后)
  - 或使用相对路径在 Electron 配置中指定

### Requirement: 开发工具集成
electron-vite SHALL 支持开发工具的调试功能。

#### Scenario: 源码映射(Source Maps)
- **WHEN** 在开发模式下调试代码
- **THEN** 所有进程都生成源码映射:
  - 主进程: `.map` 文件
  - 预加载脚本: `.map` 文件
  - 渲染进程: Vite 内置 sourcemap

#### Scenario: DevTools 扩展
- **WHEN** 开发者需要调试 React 组件
- **THEN** 可以安装并使用:
  - React DevTools 扩展
  - Redux DevTools(如果需要)

### Requirement: 环境变量支持
构建工具 SHALL 支持 .env 文件和环境变量注入。

#### Scenario: 开发环境变量
- **WHEN** 使用 `.env` 文件
- **THEN** electron-vite:
  - 加载 `.env` 和 `.env.local` 文件
  - 通过 `import.meta.env` 暴露变量
  - 支持 `VITE_` 前缀的变量

#### Scenario: 环境变量类型定义
- **WHEN** 使用 TypeScript
- **THEN** 提供 `import.meta.env` 的类型定义
  - 可通过 `vite/client` 类型包自动获取

