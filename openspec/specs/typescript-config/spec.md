# typescript-config Specification

## Purpose
TBD - created by archiving change init-electron-project. Update Purpose after archive.
## Requirements
### Requirement: TypeScript 基础配置
项目 SHALL 使用最新的稳定版本 TypeScript,并创建适合 Electron 项目的基础配置。

#### Scenario: TypeScript 版本
- **WHEN** 安装 TypeScript
- **THEN** 使用 TypeScript 5.9.x 版本(不小于 5.9.0)

#### Scenario: 基础 tsconfig.json
- **WHEN** 项目根目录存在 tsconfig.json
- **THEN** 配置包含:
  - `"composite": true` - 启用项目引用
  - 指向主进程、预加载脚本和渲染进程的子配置
  - 基础编译器选项(如 strict 模式)

### Requirement: 主进程 TypeScript 配置
主进程代码 SHALL 使用独立的 TypeScript 配置,支持 Node.js API 和 ES 模块。

#### Scenario: tsconfig.main.json 内容
- **WHEN** 编译主进程代码
- **THEN** 配置包括:
  - `"target": "ES2020"` 或更新
  - `"module": "ESNext"` - ES 模块支持
  - `"moduleResolution": "Bundler"` - 模块解析策略
  - `"lib": ["ES2020"]` - 包含 ES2020 标准库
  - `"types": ["node"]` - Node.js 类型定义
  - `"paths": { "@main/*": ["./src/main/*"], "@preload/*": ["./src/preload/*"] }` - 路径别名
  - 不启用 JSX(主进程不渲染 UI)

#### Scenario: 主进程类型检查
- **WHEN** TypeScript 编译器检查 src/main/ 下的代码
- **THEN** 允许使用:
  - Node.js 全局变量(process, Buffer 等)
  - Electron API(BrowserWindow, app 等)
  - ES 模块 import/export 语法

### Requirement: 预加载脚本 TypeScript 配置
预加载脚本 SHALL 使用与主进程类似的配置,但支持 contextBridge API。

#### Scenario: tsconfig.preload.json 内容
- **WHEN** 编译预加载脚本
- **THEN** 配置继承主进程配置,并包括:
  - 支持 contextBridge 和 ipcRenderer 类型
  - 启用严格模式
  - `"paths": { "@main/*": ["./src/main/*"], "@preload/*": ["./src/preload/*"] }` - 路径别名
  - 不启用 JSX(预加载脚本不渲染 UI)

### Requirement: 渲染进程 TypeScript 配置
渲染进程代码 SHALL 使用独立的 TypeScript 配置,支持 React JSX 和浏览器 API。

#### Scenario: tsconfig.renderer.json 内容
- **WHEN** 编译渲染进程代码
- **THEN** 配置包括:
  - `"target": "ES2020"`
  - `"jsx": "react-jsx"` - React 19 JSX 转换
  - `"lib": ["ES2020", "DOM", "DOM.Iterable"]` - 浏览器 API
  - `"moduleResolution": "Bundler"`
  - `"types": ["vite/client"]` - Vite 客户端类型
  - `"paths": { "@renderer/*": ["./src/renderer/src/*"], "@main/*": ["./src/main/*"], "@preload/*": ["./src/preload/*"] }` - 路径别名
  - 不包含 Node.js 类型(增强安全性)

#### Scenario: React 组件类型支持
- **WHEN** 开发者编写 React 组件
- **THEN** TypeScript 支持:
  - JSX 语法
  - React.FC 类型(如果使用)
  - React Hooks 类型推导
  - CSS Module 类型(如果使用)

### Requirement: 类型安全
所有代码 SHALL 启用 TypeScript 严格模式,确保类型安全。

#### Scenario: strict 模式
- **WHEN** 查看 TypeScript 配置
- **THEN** 所有 tsconfig 文件包含:
  - `"strict": true`
  - `"noUnusedLocals": true` - 检查未使用的局部变量
  - `"noUnusedParameters": true` - 检查未使用的参数
  - `"noFallthroughCasesInSwitch": true` - 检查 switch 语句

#### Scenario: 路径别名配置
- **WHEN** 导入模块
- **THEN** 支持以下路径别名(如果配置):
  - `@/` 指向 `src/renderer/src/`
  - 允许使用 `import Component from '@/Component'`

