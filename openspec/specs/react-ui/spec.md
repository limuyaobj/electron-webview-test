# react-ui Specification

## Purpose
TBD - created by archiving change init-electron-project. Update Purpose after archive.
## Requirements
### Requirement: React 框架集成
渲染进程 SHALL 使用 React 19 作为 UI 框架,提供声明式的用户界面。

#### Scenario: React 版本
- **WHEN** 检查生产依赖
- **THEN** 安装 React 19.2 系列版本:
  - `react` 版本 ^19.2.0
  - `react-dom` 版本 ^19.2.0

#### Scenario: React 入口文件
- **WHEN** 创建渲染进程入口
- **THEN** src/renderer/src/main.tsx 包含:
  - 导入 ReactDOM
  - 导入根组件(App)
  - 使用 createRoot 或 hydrateRoot 挂载应用
  - 导入渲染进程的样式文件(如果有)

#### Scenario: React 根组件
- **WHEN** 创建 App 组件
- **THEN** src/renderer/src/App.tsx 作为应用根组件:
  - 导出为默认组件
  - 包含基础的路由配置
  - 提供应用的主要布局结构

### Requirement: React Router 集成
应用 SHALL 使用 React Router v7 提供客户端路由功能。

#### Scenario: React Router 版本
- **WHEN** 检查生产依赖
- **THEN** 安装 React Router v7.6(版本 ^7.6.0)

#### Scenario: 路由配置
- **WHEN** 初始化路由系统
- **THEN** 在 App.tsx 中配置:
  - 使用 BrowserRouter(渲染进程环境)
  - 定义至少一个示例路由
  - 包含根路径(/)的组件

#### Scenario: 路由组件结构
- **WHEN** 创建路由页面
- **THEN** 至少包含:
  - 一个首页组件
  - 路由配置使用 `<Routes>` 和 `<Route>` 组件
  - 使用 `<Link>` 组件进行导航(如果有多个路由)

### Requirement: HTML 模板
渲染进程 SHALL 使用 HTML 文件作为 React 应用的挂载点。

#### Scenario: index.html 结构
- **WHEN** 查看 src/renderer/index.html
- **THEN** 包含:
  - `<!DOCTYPE html>` 声明
  - `<head>` 包含 meta 标签(字符集、视口等)
  - `<body>` 包含一个根 `<div id="app"></div>`
  - 引用 main.tsx 的 `<script type="module">` 标签

#### Scenario: 开发环境挂载
- **WHEN** 开发服务器运行时
- **THEN** HTML 模板支持:
  - Vite 的 HMR 脚本注入
  - 开发工具集成
  - 正确的模块类型声明

### Requirement: React 类型支持
React 组件 SHALL 具有完整的 TypeScript 类型定义。

#### Scenario: @types 包安装
- **WHEN** 安装开发依赖
- **THEN** 包含:
  - `@types/react` - React 类型定义
  - `@types/react-dom` - React DOM 类型定义
  - 版本与 React 运行时版本匹配

#### Scenario: 组件类型定义
- **WHEN** 编写 React 组件
- **THEN** TypeScript 支持:
  - Props 接口定义
  - React.FC 类型(如果使用函数组件模式)
  - children 属性类型推导
  - 事件处理器类型(如 React.MouseEvent)

### Requirement: 渲染进程安全性
React 应用 SHALL 遵循 Electron 安全最佳实践。

#### Scenario: 禁用 Node.js 集成
- **WHEN** 配置 BrowserWindow
- **THEN** 设置 `nodeIntegration: false`

#### Scenario: 启用上下文隔离
- **WHEN** 配置 BrowserWindow
- **THEN** 设置 `contextIsolation: true`

#### Scenario: 安全的 API 访问
- **WHEN** React 组件需要访问主进程功能
- **THEN** 通过预加载脚本暴露的 API:
  - 使用 window.exposedApi 或类似命名空间
  - 不直接使用 Node.js 或 Electron 模块
  - 所有跨进程通信通过预定义的 API

### Requirement: CSS Modules + SCSS
项目 SHALL 使用 CSS Modules 配合 SCSS 作为样式解决方案。

#### Scenario: SCSS 依赖安装
- **WHEN** 安装开发依赖
- **THEN** 包含 `sass` 包用于 SCSS 编译

#### Scenario: CSS Modules 文件命名
- **WHEN** 创建组件样式文件
- **THEN** 遵循命名约定:
  - 使用 `.module.scss` 扩展名
  - 文件名与组件名匹配
  - 例如: `Button.module.scss`, `HomePage.module.scss`

#### Scenario: CSS Modules 导入和使用
- **WHEN** 在 React 组件中使用样式
- **THEN** 使用 CSS Modules 导入方式:
  ```tsx
  import styles from './ComponentName.module.scss'

  function ComponentName() {
    return <div className={styles.container}>Content</div>
  }
  ```

#### Scenario: SCSS 特性支持
- **WHEN** 编写 SCSS 样式
- **THEN** 支持以下特性:
  - 变量(Variables): `$primary-color: #007bff`
  - 嵌套(Nesting): 选择器嵌套
  - 混合(Mixins): `@mixin` 和 `@include`
  - 继承: `@extend`
  - 模块化: `@import` 和 `@use`

#### Scenario: TypeScript 类型支持
- **WHEN** 使用 CSS Modules
- **THEN** TypeScript 提供类型安全:
  - Vite 自动生成 CSS Modules 类型声明
  - styles 对象的属性具有类型提示
  - 拼写错误会在编译时被检测

#### Scenario: 样式隔离
- **WHEN** 多个组件使用相同的类名
- **THEN** CSS Modules 确保样式隔离:
  - 每个组件的样式独立作用域
  - 不存在全局样式污染
  - 类名在构建时自动生成唯一标识

