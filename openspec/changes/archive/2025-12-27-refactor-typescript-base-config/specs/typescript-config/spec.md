# typescript-config Specification Delta

## ADDED Requirements

### Requirement: TypeScript 基础配置文件
项目 SHALL 提供 `tsconfig.base.json` 作为所有 TypeScript 子配置的公共基础,包含跨模块共享的编译器选项,不包含路径别名配置。

#### Scenario: 基础配置文件存在
- **WHEN** 查看项目根目录
- **THEN** 存在 `tsconfig.base.json` 文件
- **AND** 文件包含有效的 JSON 配置

#### Scenario: 基础配置包含公共编译选项
- **WHEN** 读取 `tsconfig.base.json`
- **THEN** `compilerOptions` 包含以下公共选项:
  - `"composite": true` - 启用项目引用
  - `"target": "ES2020"` - 编译目标
  - `"module": "ESNext"` - 模块系统
  - `"moduleResolution": "Bundler"` - 模块解析策略
  - `"strict": true` - 严格类型检查
  - `"esModuleInterop": true` - ES 模块互操作
  - `"skipLibCheck": true` - 跳过库文件检查
  - `"skipDefaultLibCheck": true` - 跳过默认库检查
  - `"noUnusedLocals": true` - 检查未使用的局部变量
  - `"noUnusedParameters": true` - 检查未使用的参数
  - `"noFallthroughCasesInSwitch": true` - 检查 switch 穿透
  - `"resolveJsonModule": true` - 支持 JSON 模块
  - `"noEmit": true` - 不生成输出文件

#### Scenario: 基础配置不包含路径别名
- **WHEN** 读取 `tsconfig.base.json` 的 `compilerOptions`
- **THEN** 不包含 `paths` 配置
- **AND** 路径别名由各子配置独立定义

## MODIFIED Requirements

### Requirement: 主进程 TypeScript 配置
主进程代码 SHALL 使用独立的 TypeScript 配置,通过继承基础配置获得公共编译器选项,定义主进程特定的路径别名和类型。

#### Scenario: tsconfig.main.json 继承基础配置
- **WHEN** 读取 `tsconfig.main.json`
- **THEN** 包含 `"extends": "./tsconfig.base.json"`
- **AND** 继承基础配置的所有公共编译器选项
- **AND** 仅声明主进程特定选项

#### Scenario: tsconfig.main.json 特定配置
- **WHEN** 读取 `tsconfig.main.json` 的 `compilerOptions`
- **THEN** 包含主进程特定配置:
  - `"lib": ["ES2020"]` - ES2020 标准库
  - `"types": ["node"]` - Node.js 类型定义
  - `"paths": { "@main/*": ["./src/main/*"], "@shared/*": ["./src/shared/*"] }` - 主进程路径别名
- **AND** 不包含 `@preload/*` 和 `@renderer/*` 路径别名
- **AND** 不重复基础配置中已定义的选项

#### Scenario: 主进程模块隔离
- **WHEN** 开发者在 src/main/ 中编写代码
- **THEN** 可以导入 `@main/*` 和 `@shared/*` 模块
- **AND** TypeScript 不允许导入 `@preload/*` 和 `@renderer/*` 模块
- **AND** 防止主进程意外引用渲染层代码

#### Scenario: 主进程类型检查
- **WHEN** TypeScript 编译器检查 src/main/ 下的代码
- **THEN** 允许使用:
  - Node.js 全局变量(process, Buffer 等)
  - Electron API(BrowserWindow, app 等)
  - ES 模块 import/export 语法
- **AND** 应用基础配置的严格类型检查规则

### Requirement: 预加载脚本 TypeScript 配置
预加载脚本 SHALL 使用独立的 TypeScript 配置,通过继承基础配置获得公共编译器选项,定义预加载脚本特定的路径别名和类型。

#### Scenario: tsconfig.preload.json 继承基础配置
- **WHEN** 读取 `tsconfig.preload.json`
- **THEN** 包含 `"extends": "./tsconfig.base.json"`
- **AND** 继承基础配置的所有公共编译器选项
- **AND** 仅声明预加载脚本特定选项

#### Scenario: tsconfig.preload.json 特定配置
- **WHEN** 读取 `tsconfig.preload.json` 的 `compilerOptions`
- **THEN** 包含预加载脚本特定配置:
  - `"lib": ["ES2020", "DOM", "DOM.Iterable"]` - ES2020 + DOM API(预加载脚本运行在渲染进程)
  - `"types": ["node"]` - Node.js 类型定义(预加载脚本具有 Node.js 权限)
  - `"paths": { "@preload/*": ["./src/preload/*"], "@shared/*": ["./src/shared/*"] }` - 预加载脚本路径别名
- **AND** 不包含 `@main/*` (实际代码) 和 `@renderer/*` 路径别名
- **AND** 不重复基础配置中已定义的选项

#### Scenario: 预加载脚本模块隔离
- **WHEN** 开发者在 src/preload/ 中编写代码
- **THEN** 可以导入 `@preload/*` 和 `@shared/*` 模块
- **AND** TypeScript 不允许导入 `@main/*` (实际代码) 和 `@renderer/*` 模块
- **AND** 允许使用 `import type` 从其他模块导入类型定义

#### Scenario: 预加载脚本类型检查
- **WHEN** TypeScript 编译器检查 src/preload/ 下的代码
- **THEN** 允许使用:
  - contextBridge API
  - ipcRenderer 类型
  - Node.js 全局变量 (process, Buffer 等)
  - 浏览器 API (window, document 等)
- **AND** 应用基础配置的严格类型检查规则

### Requirement: 渲染进程 TypeScript 配置
渲染进程代码 SHALL 使用独立的 TypeScript 配置,通过继承基础配置获得公共编译器选项,定义渲染进程特定的路径别名、JSX 支持和浏览器 API。

#### Scenario: tsconfig.renderer.json 继承基础配置
- **WHEN** 读取 `tsconfig.renderer.json`
- **THEN** 包含 `"extends": "./tsconfig.base.json"`
- **AND** 继承基础配置的所有公共编译器选项
- **AND** 仅声明渲染进程特定选项

#### Scenario: tsconfig.renderer.json 特定配置
- **WHEN** 读取 `tsconfig.renderer.json` 的 `compilerOptions`
- **THEN** 包含渲染进程特定配置:
  - `"jsx": "react-jsx"` - React 19 JSX 转换
  - `"lib": ["ES2020", "DOM", "DOM.Iterable"]` - 浏览器 API
  - `"types": ["vite/client"]` - Vite 客户端类型
  - `"paths": { "@renderer/*": ["./src/renderer/src/*"], "@shared/*": ["./src/shared/*"] }` - 渲染进程路径别名
- **AND** 不包含 `@main/*` 和 `@preload/*` (实际代码) 路径别名
- **AND** 不重复基础配置中已定义的选项

#### Scenario: 渲染进程模块隔离
- **WHEN** 开发者在 src/renderer/ 中编写代码
- **THEN** 可以导入 `@renderer/*` 和 `@shared/*` 模块
- **AND** TypeScript 不允许导入 `@main/*` 和 `@preload/*` (实际代码) 模块
- **AND** 允许使用 `import type` 从其他模块导入类型定义
- **AND** 防止渲染进程意外导入主进程或预加载脚本的实际代码

#### Scenario: React 组件类型支持
- **WHEN** 开发者编写 React 组件
- **THEN** TypeScript 支持:
  - JSX 语法
  - React.FC 类型(如果使用)
  - React Hooks 类型推导
  - CSS Module 类型(如果使用)
- **AND** 应用基础配置的严格类型检查规则

### Requirement: 类型安全
所有代码 SHALL 启用 TypeScript 严格模式,确保类型安全。

#### Scenario: strict 模式通过继承应用
- **WHEN** 查看任意子配置文件
- **THEN** 不需要显式声明 `"strict": true`
- **AND** 严格模式通过继承 `tsconfig.base.json` 应用
- **AND** 所有子配置享受相同的严格类型检查

#### Scenario: 路径别名配置遵循模块隔离
- **WHEN** 在不同模块中使用路径别名导入
- **THEN** 主进程可使用 `@main/*`, `@shared/*`
- **AND** 预加载脚本可使用 `@preload/*`, `@shared/*`
- **AND** 渲染进程可使用 `@renderer/*`, `@shared/*`
- **AND** 路径解析在所有配置中保持一致
- **AND** TypeScript 配置强制模块边界,防止跨模块导入实际代码

## ADDED Requirements

### Requirement: 跨模块类型引用
跨模块类型引用 SHALL 仅使用 `import type` 语法,不导入实际代码实现。

#### Scenario: 使用 import type 导入类型
- **WHEN** 需要在渲染进程使用预加载脚本的类型
- **THEN** 使用 `import type { SomeType } from '@preload/types'`
- **AND** TypeScript 编译通过
- **AND** 运行时不导入实际代码

#### Scenario: 不允许跨模块导入实际代码
- **WHEN** 尝试使用 `import { someFunction } from '@main/utils'` 在渲染进程
- **THEN** TypeScript 报错模块未找到
- **AND** 防止跨模块的实际代码导入

#### Scenario: 共享类型定义推荐使用 @shared/*
- **WHEN** 需要在多个模块间共享类型定义
- **THEN** 推荐将类型定义放在 `src/shared/types/*` 下
- **AND** 使用 `import type { SomeType } from '@shared/types/SomeType'`
- **AND** 避免跨模块直接导入类型定义文件
