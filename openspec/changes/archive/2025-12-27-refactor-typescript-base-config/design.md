# Design: TypeScript 基础配置重构

## Architecture Overview

### 当前配置结构
```
tsconfig.json (project references)
├── tsconfig.main.json (完整配置,包含公共项)
├── tsconfig.preload.json (完整配置,包含公共项)
└── tsconfig.renderer.json (完整配置,包含公共项)
```

**问题**: 三个配置文件存在 60%+ 的重复代码,且 paths 配置违反模块隔离原则

### 目标配置结构
```
tsconfig.json (project references)
├── tsconfig.base.json (公共配置,无 paths)
│   └── compilerOptions (编译选项)
├── tsconfig.main.json (extends base + 自身 paths + Node.js types)
├── tsconfig.preload.json (extends base + 自身 paths + Node.js types)
└── tsconfig.renderer.json (extends base + 自身 paths + JSX, DOM types)
```

**优势**:
- 单一真实来源 (Single Source of Truth)
- 配置分层清晰
- **模块边界明确**: 每个模块只能访问自己的路径和 shared
- **防止意外引用**: 主进程配置中无 @preload/*,就无法引用预加载代码
- 符合 Electron 安全最佳实践

## Electron 模块隔离原则

### 为什么不应该跨模块引用?

1. **主进程 (Main Process)**
   - 运行环境: Node.js
   - 职责: 应用生命周期管理、窗口创建、系统 API
   - 可引用: `@main/*`, `@shared/*`
   - 不可引用: `@preload/*`, `@renderer/*`

2. **预加载脚本 (Preload Script)**
   - 运行环境: 渲染进程 + Node.js 双环境(具有特权)
   - 职责: 安全桥接层,通过 contextBridge 暴露受限 API
   - 可引用: `@preload/*`, `@shared/*`
   - 不可引用: `@main/*` (实际代码), `@renderer/*`
   - 可 `import type`: from `@main/*` (仅类型定义)
   - **特殊**: 可同时使用 Node.js API 和浏览器 DOM API

3. **渲染进程 (Renderer Process)**
   - 运行环境: 浏览器环境
   - 职责: UI 渲染、用户交互
   - 可引用: `@renderer/*`, `@shared/*`
   - 不可引用: `@main/*`, `@preload/*` (实际代码)
   - 可 `import type`: from `@main/*`, `@preload/*` (仅类型定义)

### 安全考虑

```javascript
// ❌ 错误: 渲染进程直接导入主进程代码
import { createWindow } from '@main/window' // 运行时错误!

// ✅ 正确: 渲染进程只导入类型
import type { WindowConfig } from '@main/window'

// ✅ 正确: 渲染进程使用自己的代码
import { MyComponent } from '@renderer/components/MyComponent'
```

## Detailed Design

### tsconfig.base.json 配置

**只包含公共编译选项,不包含 paths**:
```json
{
  "compilerOptions": {
    // 编译目标
    "composite": true,
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "Bundler",

    // 类型检查
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    // 互操作性
    "esModuleInterop": true,
    "resolveJsonModule": true,

    // 性能优化
    "skipLibCheck": true,
    "skipDefaultLibCheck": true,

    // 输出控制
    "noEmit": true
    // 注意: 无 paths 配置
  }
}
```

### 子配置继承策略

#### tsconfig.main.json
```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ES2020"],           // 主进程只需要 ES2020
    "types": ["node"],           // Node.js 类型
    "paths": {
      "@main/*": ["./src/main/*"],      // 主进程自己的代码
      "@shared/*": ["./src/shared/*"]   // 共享代码
      // 注意: 没有 @preload/* 和 @renderer/*
    }
  },
  "include": ["src/main/**/*", "src/shared/**/*"],
  "exclude": ["node_modules"]
}
```

#### tsconfig.preload.json
```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ES2020", "DOM", "DOM.Iterable"], // 预加载脚本需要 ES2020 + DOM API
    "types": ["node"],                        // Node.js 类型
    "paths": {
      "@preload/*": ["./src/preload/*"], // 预加载脚本自己的代码
      "@shared/*": ["./src/shared/*"]     // 共享代码
      // 注意: 没有 @main/* (实际代码) 和 @renderer/*
    }
  },
  "include": ["src/preload/**/*", "src/shared/**/*"],
  "exclude": ["node_modules"]
}
```

**为什么预加载脚本需要 DOM API?**
- 运行在渲染进程中,可以访问浏览器 API
- 使用 `contextBridge.exposeInMainWorld` 需要 `window` 对象
- 可能需要操作 DOM 或访问浏览器全局对象
- 同时具有 Node.js 权限,所以 `types: ["node"]` 仍然需要

#### tsconfig.renderer.json
```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",                          // React JSX
    "lib": ["ES2020", "DOM", "DOM.Iterable"],   // 浏览器 API
    "types": ["vite/client"],                    // Vite 类型
    "paths": {
      "@renderer/*": ["./src/renderer/src/*"],  // 渲染进程自己的代码
      "@shared/*": ["./src/shared/*"]           // 共享代码
      // 注意: 没有 @main/* 和 @preload/* (实际代码)
    }
  },
  "include": ["src/renderer/**/*", "src/shared/**/*", "vite-env.d.ts"],
  "exclude": ["node_modules"]
}
```

## 跨模块类型引用

虽然不应该跨模块引用实际代码,但可以跨模块引用类型定义:

### 使用 `import type` 语法

```typescript
// src/preload/types.ts
import type { BrowserWindow } from 'electron' // ✅ 从外部包导入类型

// src/renderer/src/electron.d.ts
import type { ElectronAPI } from '@preload/types' // ✅ 从 preload 导入类型定义

// ❌ 不要这样做 (导入实际代码)
import { exposeAPI } from '@preload/index'
```

### 类型定义文件

如果需要在渲染进程使用主进程或预加载的类型,推荐在 `src/renderer/src/` 下创建类型声明文件:

```typescript
// src/renderer/src/electron.d.ts
export interface WindowElectronAPI {
  // 声明暴露的 API 类型,不导入实际实现
  sendMessage: (message: string) => void
  onMessage: (callback: (msg: string) => void) => void
}

declare global {
  interface Window {
    electronAPI: WindowElectronAPI
  }
}
```

## Configuration Merging Behavior

TypeScript 的 `extends` 机制:
1. **继承**所有基础配置的 compilerOptions
2. **覆盖**子配置中同名的选项
3. **paths 完全覆盖**: 子配置的 paths 会完全替换基础配置的 paths

**关键点**:
- 因为 paths 是完全覆盖,所以基础配置不应该包含 paths
- 每个模块独立定义自己需要的 paths
- `lib` 会覆盖而非合并,子配置需要声明完整的 lib 数组
- 标量选项(如 `target`, `jsx`)直接覆盖

## Migration Strategy

### 步骤 1: 创建基础配置
- 创建 `tsconfig.base.json`
- 从任一子配置复制公共选项(排除 paths)
- 验证语法正确性

### 步骤 2: 重构子配置
1. **备份**现有配置(可选)
2. **更新** tsconfig.main.json:
   - 添加 `"extends": "./tsconfig.base.json"`
   - 保留并精简 `paths`: 只保留 `@main/*` 和 `@shared/*`
   - 删除其他已继承的重复选项
3. **验证** `npx tsc --build tsconfig.main.json` 正常工作
4. **重复**步骤 2-3 处理 preload 和 renderer

### 步骤 3: 验证模块隔离
- 运行类型检查: `npx tsc --build`
- 尝试在主进程导入 `@preload/*` - 应该报错
- 尝试在渲染进程导入 `@main/*` - 应该报错
- 确认只有 `import type` 可以跨模块引用

## Trade-offs Considered

### Option A: 基础配置不包含 paths ✅ 推荐
**优点**:
- 模块边界明确,防止意外引用
- 符合 Electron 安全最佳实践
- 每个模块的 paths 配置独立
- 易于理解和维护

**缺点**:
- paths 配置在每个模块中有少量重复(只有 `@shared/*`)

### Option B: 基础配置包含所有 paths
**优点**:
- paths 配置集中管理

**缺点**:
- ❌ 违反模块隔离原则
- ❌ 主进程可以引用 `@preload/*`,存在安全风险
- ❌ 渲染进程可以引用 `@main/*`,破坏架构边界
- TypeScript 配置无法阻止运行时导入

**结论**: 选择 Option A,优先保证模块安全和架构清晰

## Open Questions
无 - 重构范围明确,技术方案成熟

## Future Considerations

如果将来需要跨模块共享更多类型定义:
1. 扩展 `@shared/types/*` 存放跨模块类型
2. 使用 `import type { XXX } from '@shared/types/XXX'`
3. 避免直接跨模块导入类型定义文件

类型定义应该与实现分离,共享类型放在 `@shared/*` 下。
