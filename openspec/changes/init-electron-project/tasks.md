## 1. 项目依赖安装

- [ ] 1.1 安装核心生产依赖
  - `pnpm add electron` (使用最新稳定版)
  - `pnpm add react@^19.2.0 react-dom@^19.2.0` (React 19.2.x, 最新稳定版)
  - `pnpm add react-router@^7.6.0` (React Router v7.6.x, 最新稳定版)

- [ ] 1.2 安装开发依赖
  - `pnpm add -D electron-vite@^5.0.0` (electron-vite 5.x, 最新稳定版)
  - `pnpm add -D typescript@^5.9.0` (TypeScript 5.9.x, 最新稳定版)
  - `pnpm add -D @types/react@^19.0.0 @types/react-dom@^19.0.0`
  - `pnpm add -D vite` (作为 electron-vite 的依赖)
  - `pnpm add -D sass` (用于 CSS Modules + SCSS)

- [ ] 1.3 更新 package.json 脚本
  - 添加 `"dev": "electron-vite dev"`
  - 添加 `"build": "electron-vite build"`
  - 添加 `"type-check": "tsc --noEmit"`

## 2. 项目目录结构创建

- [ ] 2.1 创建源代码目录
  - 创建 `src/main/` 目录
  - 创建 `src/preload/` 目录
  - 创建 `src/renderer/` 目录
  - 创建 `src/renderer/src/` 目录
  - 创建 `src/renderer/src/components/` 目录
  - 创建 `src/renderer/src/pages/` 目录

- [ ] 2.2 创建类型声明和配置文件
  - 创建 `vite-env.d.ts` (Vite 环境类型声明)
  - 确保 .gitignore 包含 `out/` 和 `dist/`

## 3. TypeScript 配置

- [ ] 3.1 创建基础 tsconfig.json
  - 设置 `"composite": true`
  - 引用三个子配置文件

- [ ] 3.2 创建 tsconfig.main.json
  - 配置 target: ES2020
  - 配置 module: ESNext
  - 配置 moduleResolution: Bundler
  - 包含 Node.js types
  - 启用 strict 模式
  - 配置路径别名 `@main/*`, `@preload/*`

- [ ] 3.3 创建 tsconfig.preload.json
  - 继承或复制主进程配置
  - 包含 contextBridge 相关类型
  - 配置路径别名 `@main/*`, `@preload/*`

- [ ] 3.4 创建 tsconfig.renderer.json
  - 配置 JSX: react-jsx
  - 包含 DOM 和 DOM.Iterable lib
  - 包含 vite/client types
  - 启用 strict 模式
  - 配置路径别名 `@renderer/*`
  - 可选:添加 `@main/*`, `@preload/*` 用于类型导入(仅用于 `import type`,不导入实际代码)

## 4. electron-vite 配置

- [ ] 4.1 创建 electron.vite.config.ts
  - 配置 main 进程入口和构建选项
  - 配置 preload 进程入口和构建选项
  - 配置 renderer 进程(root, build, resolve)

- [ ] 4.2 配置路径别名
  - 在 electron.vite.config.ts 中为不同进程配置别名:
    - `@main`: `src/main/`
    - `@preload`: `src/preload/`
    - `@renderer`: `src/renderer/src/`
  - 在 tsconfig.*.json 中配置对应的 paths
  - 确保 TypeScript 和 Vite 使用相同的别名

## 5. 主进程代码

- [ ] 5.1 创建 src/main/index.ts
  - 导入 electron 模块(app, BrowserWindow)
  - 实现创建窗口函数
  - 配置 BrowserWindow 安全选项(nodeIntegration: false, contextIsolation: true)
  - 加载渲染进程 HTML(开发: URL, 生产: file://)
  - 添加 app.whenReady() 和窗口关闭事件处理

- [ ] 5.2 配置主进程开发环境
  - 确保开发时加载 Vite 开发服务器 URL
  - 确保生产时加载打包后的 index.html

## 6. 预加载脚本

- [ ] 6.1 创建 src/preload/index.ts
  - 导入 contextBridge 和 ipcRenderer
  - 定义暴露的 API 接口(初期可为空或示例)
  - 使用 contextBridge.exposeInMainWorld 暴露 API
  - 添加 TypeScript 类型声明(global 接口扩展)

## 7. 渲染进程 - HTML 模板

- [ ] 7.1 创建 src/renderer/index.html
  - 添加 DOCTYPE html 声明
  - 添加 meta 标签(charset, viewport)
  - 创建根 div `<div id="app"></div>`
  - 添加 script 标签 `<script type="module" src="/src/main.tsx"></script>`

## 8. 渲染进程 - React 应用

- [ ] 8.1 创建 src/renderer/src/main.tsx
  - 导入 React 和 ReactDOM
  - 导入 App 组件
  - 导入样式文件(可选)
  - 使用 createRoot 挂载应用到 #app 元素
  - 添加 StrictMode(可选)

- [ ] 8.2 创建 src/renderer/src/App.tsx
  - 定义根组件函数
  - 使用 React Router 的 BrowserRouter
  - 创建至少一个示例路由(如首页)
  - 返回 JSX 结构

- [ ] 8.3 创建示例页面组件
  - 创建 src/renderer/src/pages/Home.tsx
  - 添加基础内容(标题、说明文字)
  - 导出为默认组件

- [ ] 8.4 配置路由(在 App.tsx 中)
  - 导入 Routes 和 Route 组件
  - 定义根路径(/)指向 Home 组件
  - 添加基础布局结构(如 header, main)

## 9. 样式和资源

- [ ] 9.1 添加基础样式文件
  - 创建 src/renderer/src/index.scss (全局样式)
  - 在 main.tsx 中导入全局样式文件
  - 添加基础 CSS reset 或样式

- [ ] 9.2 为示例页面添加 CSS Modules
  - 创建 src/renderer/src/pages/Home.module.scss
  - 在 Home.tsx 中导入并使用样式
  - 验证 SCSS 语法和 CSS Modules 工作正常

- [ ] 9.3 为 App 组件添加样式
  - 创建 src/renderer/src/App.module.scss
  - 在 App.tsx 中导入并使用样式
  - 定义基础布局样式

## 10. 配置验证

- [ ] 10.1 更新 package.json main 字段
  - 设置 `"main": "out/main/index.js"`

- [ ] 10.2 添加 .gitignore 条目
  - 添加 `out/`
  - 添加 `dist/`
  - 添加 `*.log`
  - 添加 `node_modules/`

- [ ] 10.3 验证开发环境
  - 运行 `pnpm dev`
  - 确认 Electron 窗口正常打开
  - 确认 React 应用正常渲染
  - 确认 SCSS 样式正常加载
  - 确认控制台无错误

- [ ] 10.4 验证类型检查
  - 运行 `pnpm type-check`
  - 确认无 TypeScript 错误

- [ ] 10.5 验证 CSS Modules 类型安全
  - 尝试在样式中故意拼写错误
  - 确认 TypeScript 能检测到错误
  - 修正错误并验证编译通过

- [ ] 10.6 验证生产构建
  - 运行 `pnpm build`
  - 确认 out/ 目录结构正确
  - 确认所有文件都已生成(包括编译后的 CSS)

## 11. 文档和清理

- [ ] 11.1 创建基础 README.md(可选)
  - 记录项目介绍
  - 记录开发命令(pnpm dev, pnpm build)
  - 记录项目结构说明

- [ ] 11.2 清理临时文件
  - 删除不需要的测试文件
  - 确保没有未使用的依赖

## 12. 最终验证

- [ ] 12.1 完整开发流程测试
  - 删除 node_modules 和 out/
  - 重新运行 `pnpm install`
  - 运行 `pnpm dev` 确认从零开始可以正常启动

- [ ] 12.2 生产构建测试
  - 运行 `pnpm build`
  - 使用 `electron .` 启动构建后的应用
  - 确认应用功能正常
