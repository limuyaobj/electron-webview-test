# Design: Electron + React + TypeScript 项目架构

## Context
这是一个全新的 Electron WebView 测试项目,需要建立现代化的开发环境。项目需要支持:
- TypeScript 开发体验(类型安全、IDE 支持)
- React 作为 UI 框架
- 快速的开发迭代(热更新、快速构建)
- 生产环境打包能力

## Constraints
- 必须使用 pnpm 作为包管理器
- 必须使用最新稳定版本的 TypeScript 和 React 19
- 必须遵循 Electron 安全最佳实践
- 必须支持开发和生产环境的构建流程

## Goals / Non-Goals
**Goals:**
- 建立完整可运行的 Electron + React + TypeScript 项目
- 使用 electron-vite 作为构建工具(提供快速的开发体验)
- 配置适合 Electron 的 TypeScript 环境
- 集成 React 19 和 React Router v7
- 提供清晰的项目结构和开发工作流

**Non-Goals:**
- 不包含生产环境的代码签名配置
- 不包含自动更新机制
- 不包含测试框架(后续可添加)
- 不包含 WebView 相关功能(这是下一个阶段的工作)

## Decisions

### 1. 构建工具选择: electron-vite
**Decision**: 使用 electron-vite 作为构建工具

**理由**:
- 专为 Electron 设计,继承 Vite 的快速热更新
- 开箱即用的 TypeScript 支持
- 内置主进程、渲染进程、预加载脚本的分离构建
- 官方维护,社区活跃

**替代方案**:
- electron-forge: 更全面但配置复杂,构建速度较慢
- electron-builder: 仅打包,不处理开发构建
- 自定义 webpack 配置: 过于复杂,维护成本高

### 2. TypeScript 配置策略
**Decision**: 使用多 tsconfig 文件策略

**理由**:
- 主进程和渲染进程有不同的 TypeScript 配置需求
- 主进程: 可以使用 Node.js API
- 渲染进程: 需要支持 JSX,浏览器 API

**文件结构**:
```
tsconfig.json          # 基础配置
tsconfig.main.json     # 主进程配置
tsconfig.preload.json  # 预加载脚本配置
tsconfig.renderer.json # 渲染进程配置
```

### 3. React 版本和路由
**Decision**: 使用 React 19 + React Router v7

**理由**:
- React 19 是最新稳定版本,提供最新的特性和性能优化
- React Router v7 是与 React 19 配套的最新路由版本
- React Router v7 使用新的 API: `createBrowserRouter` 和 `BrowserRouter`
- 两者都是项目长期维护的基础

**最新 API 使用方式**:
```tsx
// 方式 1: 使用 BrowserRouter (声明式)
import { BrowserRouter, Routes, Route } from 'react-router'

<BrowserRouter>
  <Routes>
    <Route path="/" element={<App />} />
  </Routes>
</BrowserRouter>

// 方式 2: 使用 RouterProvider (编程式)
import { createBrowserRouter, RouterProvider } from 'react-router'

const router = createBrowserRouter([
  { path: '/', Component: App }
])

<RouterProvider router={router} />
```

### 4. CSS 方案选择
**Decision**: 使用 CSS Modules + SCSS

**理由**:
- CSS Modules 提供样式隔离,避免全局污染
- SCSS 提供变量、嵌套、混合等强大特性
- 与 TypeScript 配合良好,可进行类型检查
- 适合组件化开发,每个组件有自己的样式文件

**实现方式**:
- 文件命名: `ComponentName.module.scss`
- 导入方式: `import styles from './ComponentName.module.scss'`
- TypeScript 支持: 通过 Vite 的 CSS Modules 类型声明

### 5. 路径别名配置
**Decision**: 使用多路径别名策略,为不同进程配置独立的别名

**理由**:
- 清晰区分不同进程的代码引用
- 避免跨进程引用错误
- 提高代码可维护性

**路径别名配置**:
```
@main  -> src/main/
@preload -> src/preload/
@renderer -> src/renderer/src/
```

**使用原则**:
1. **主进程**: 使用 `@main/*`, `@preload/*` - 可以导入主进程和预加载脚本的代码
2. **预加载脚本**: 使用 `@main/*`, `@preload/*` - 可以导入主进程代码和预加载脚本内部代码
3. **渲染进程**:
   - 主要使用 `@renderer/*` - 导入渲染进程代码
   - `@main/*`, `@preload/*` **仅用于类型导入** (`import type { SomeType }`)
   - ⚠️ **禁止**在渲染进程中导入主进程或预加载脚本的运行时代码(会导致运行时错误)

**使用示例**:
```typescript
// ✅ 主进程中引用其他模块
import { createWindow } from '@main/window'

// ✅ 预加载脚本中引用工具
import { exposeAPI } from '@preload/utils'

// ✅ 渲染进程中引用组件
import Button from '@renderer/components/Button'

// ✅ 渲染进程中仅导入类型(安全)
import type { WindowAction } from '@main/types'
import type { PreloadAPI } from '@preload/types'

// ❌ 渲染进程中导入运行时代码(危险!会导致错误)
// import { someFunction } from '@main/utils' // 不要这样做!
```

### 6. 项目目录结构
**Decision**: 采用 electron-vite 推荐的目录结构

```
electron-webview-test/
├── src/
│   ├── main/           # 主进程代码
│   │   └── index.ts    # 主进程入口
│   ├── preload/        # 预加载脚本
│   │   └── index.ts    # 预加载脚本入口
│   └── renderer/       # 渲染进程代码
│       ├── src/
│       │   ├── App.tsx         # React 根组件
│       │   ├── main.tsx        # React 入口
│       │   ├── components/     # React 组件目录
│       │   │   └── *.tsx       # 组件文件
│       │   │   └── *.module.scss # 组件样式
│       │   └── pages/          # 页面组件
│       │       └── *.tsx
│       │       └── *.module.scss
│       └── index.html  # HTML 模板
├── electron.vite.config.ts  # electron-vite 配置
├── package.json
├── tsconfig*.json
└── vite-env.d.ts          # Vite 类型声明
```

**理由**:
- 清晰的进程分离
- 符合 electron-vite 的默认约定
- 易于理解和维护

### 6. 安全配置
**Decision**: 在 BrowserWindow 和 webview 标签中强制使用安全配置

**配置项**:
```typescript
{
  nodeIntegration: false,
  contextIsolation: true,
  sandbox: true
}
```

**理由**:
- 遵循 Electron 安全最佳实践
- 防止 XSS 攻击和代码注入
- 通过预加载脚本安全地暴露 API

## Technical Architecture

### 进程架构
```
┌─────────────────────────────────────┐
│         Main Process (Node.js)      │
│  - 应用生命周期管理                  │
│  - 窗口创建和管理                    │
│  - 系统 API 调用                     │
└──────────┬──────────────────────────┘
           │ IPC
           │
┌──────────▼──────────────────────────┐
│      Preload Script (Isolated)      │
│  - 安全的 API 桥接                   │
│  - contextBridge 暴露受限 API        │
└──────────┬──────────────────────────┘
           │
┌──────────▼──────────────────────────┐
│   Renderer Process (React UI)       │
│  - React 19 应用                     │
│  - React Router v7 路由              │
│  - 用户界面交互                      │
└─────────────────────────────────────┘
```

### 构建流程
```
开发模式:
electron-vite dev
├── 启动 Vite 开发服务器(渲染进程)
├── 编译主进程 TypeScript(监听模式)
├── 编译预加载脚本 TypeScript(监听模式)
└── 启动 Electron 应用

生产构建:
electron-vite build
├── 打包渲染进程(优化、压缩)
├── 编译主进程
├── 编译预加载脚本
└── 输出到 out/ 目录
```

## Risks / Trade-offs

### Risk 1: React 19 和 React Router v7 生态系统成熟度
**风险**: 两个都是相对较新的版本,部分第三方库可能不兼容

**缓解措施**:
- 使用主流、维护良好的库
- 避免使用不常用的第三方库
- 如遇兼容性问题,考虑降级到稳定版本

### Risk 2: electron-vite 学习曲线
**风险**: 团队可能不熟悉 electron-vite 的配置和使用

**缓解措施**:
- 提供详细的 package.json 脚本注释
- 在项目 README 中记录常见命令
- 保留 electron-vite 官方文档链接

### Trade-off 1: 简单性 vs 灵活性
**选择**: 使用 electron-vite 的约定式配置,而非完全自定义

**权衡**:
- ✓ 简化配置,更快上手
- ✗ 某些高级定制可能受限
- **结论**: 对于测试项目,简单性更重要

## Migration Plan
这是一个全新项目,无需迁移。但需要确保:

1. **依赖安装顺序**:
   ```bash
   pnpm install
   ```

2. **开发环境验证**:
   ```bash
   pnpm dev
   ```
   确认应用能正常启动,热更新工作正常

3. **生产构建验证**:
   ```bash
   pnpm build
   ```
   确认输出到 out/ 目录,应用可打包运行

4. **回滚策略**:
   - 如遇问题,可通过 git reset 回退到初始化状态
   - 保留原始 package.json 作为参考

## Open Questions
1. **是否需要添加 CSS 框架**(如 Tailwind CSS)?
   - ✅ **已决定**: 使用 CSS Modules + SCSS 方案,暂不使用 Tailwind CSS

2. **是否需要配置状态管理**(如 Redux, Zustand)?
   - ✅ **已决定**: 不添加状态管理库。React 19 的 hooks 和 context 对于测试项目已足够

3. **electron-builder 打包配置是否需要包含**?
   - ✅ **已决定**: 本次仅配置开发构建,不包含打包配置。electron-builder 留待后续需求明确后再添加

## Dependencies
### 生产依赖
- electron: Electron 核心库 (最新稳定版)
- react@^19.2.0: React 19.2 UI 框架
- react-dom@^19.2.0: React DOM 渲染器
- react-router@^7.6.0: React Router v7.6 路由库

### 开发依赖
- electron-vite@^5.0.0: 构建工具 (最新稳定版,基于 Vite 5/7)
- typescript@^5.9.0: TypeScript 5.9 编译器 (支持 ECMAScript 最新特性)
- @types/react@^19.0.0: React 类型定义
- @types/react-dom@^19.0.0: React DOM 类型定义
- sass: SCSS 编译器 (用于 CSS Modules)
- vite: Vite 核心(作为 electron-vite 的依赖)

**注意**:
- 不安装 electron-builder(打包配置留待后续)
- 不安装状态管理库(Zustand, Redux 等)
- 不安装 CSS 框架(Tailwind CSS 等)

## Success Criteria
1. ✓ `pnpm dev` 能启动开发环境,热更新正常工作
2. ✓ TypeScript 类型检查通过,无编译错误
3. ✓ React 组件能正常渲染,无控制台错误
4. ✓ `pnpm build` 能成功构建生产版本
5. ✓ 项目结构清晰,易于理解和扩展
