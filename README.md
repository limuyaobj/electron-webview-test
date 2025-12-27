# Electron WebView Test

基于 Electron + React + TypeScript 的桌面应用项目。

## 技术栈

- **Electron** 39.2.7 - 桌面应用框架
- **React** 19.2.3 - UI 框架
- **React Router** 7.11.0 - 路由管理
- **TypeScript** 5.9.3 - 类型安全
- **electron-vite** 5.0.0 - 构建工具
- **Sass** - CSS 预处理器

## 项目结构

```
electron-webview-test/
├── src/
│   ├── main/           # 主进程代码
│   │   └── index.ts    # Electron 窗口管理
│   ├── preload/        # 预加载脚本
│   │   └── index.ts    # contextBridge API 暴露
│   └── renderer/       # 渲染进程 (React 应用)
│       ├── index.html  # HTML 模板
│       └── src/
│           ├── main.tsx           # React 入口
│           ├── App.tsx            # 根组件
│           ├── index.scss         # 全局样式
│           ├── electron.d.ts      # 类型声明
│           └── pages/
│               ├── Home.tsx       # 首页组件
│               └── Home.module.scss
├── electron.vite.config.ts        # electron-vite 配置
├── tsconfig.json                  # TypeScript 根配置
├── tsconfig.main.json             # 主进程 TS 配置
├── tsconfig.preload.json          # 预加载 TS 配置
└── tsconfig.renderer.json         # 渲染进程 TS 配置
```

## 开发命令

### 安装依赖

```bash
pnpm install
```

### 启动开发环境

```bash
pnpm dev
```

这将会:
- 启动 Vite 开发服务器 (http://localhost:5173)
- 打开 Electron 窗口
- 启用热模块替换 (HMR)

### 构建生产版本

```bash
pnpm build
```

构建产物将输出到 `out/` 目录。

### 类型检查

```bash
pnpm type-check
```

## 路径别名

项目中配置了以下路径别名:

- `@main/*` - 指向 `src/main/`
- `@preload/*` - 指向 `src/preload/`
- `@renderer/*` - 指向 `src/renderer/src/`

使用示例:

```typescript
// 在主进程中
import { createWindow } from '@main/index'

// 在渲染进程中 (仅用于类型导入)
import type { ElectronAPI } from '@preload/index'
```

## 安全配置

项目采用了 Electron 安全最佳实践:

- ✅ `nodeIntegration: false` - 禁用 Node.js 集成
- ✅ `contextIsolation: true` - 启用上下文隔离
- ✅ `sandbox: true` - 启用沙盒模式
- ✅ Content Security Policy (CSP) - 内容安全策略

## 主进程与渲染进程通信

通过 `contextBridge` 安全地暴露 API:

```typescript
// 在渲染进程中访问
window.electronAPI.platform      // 当前平台
window.electronAPI.versions       // 版本信息
window.electronAPI.sendMessage()  // 发送消息
```

## 样式

项目使用 **CSS Modules + SCSS**:

```tsx
import styles from './Home.module.scss'

function Home() {
  return <div className={styles.home}>Hello</div>
}
```

## License

ISC
