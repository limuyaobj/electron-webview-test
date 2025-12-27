## 1. 创建基础配置文件

- [x] 1.1 创建 `tsconfig.base.json` 文件
  - 添加公共 compilerOptions (composite, target, module, moduleResolution)
  - 添加类型检查选项 (strict, noUnusedLocals, noUnusedParameters, noFallthroughCasesInSwitch)
  - 添加互操作性选项 (esModuleInterop, resolveJsonModule)
  - 添加性能选项 (skipLibCheck, skipDefaultLibCheck)
  - 添加输出控制 (noEmit)
  - **不添加 paths 配置**(由各子配置独立定义)
  - 验证 JSON 格式正确性

## 2. 重构主进程配置

- [x] 2.1 更新 `tsconfig.main.json`
  - 添加 `"extends": "./tsconfig.base.json"`
  - 保留主进程特定配置: lib, types
  - 精简 paths 为: `@main/*` 和 `@shared/*`
  - 删除已继承的重复配置项
  - 保留 include 和 exclude 配置

## 3. 重构预加载脚本配置

- [x] 3.1 更新 `tsconfig.preload.json`
  - 添加 `"extends": "./tsconfig.base.json"`
  - 保留预加载特定配置: lib, types
  - 精简 paths 为: `@preload/*` 和 `@shared/*`
  - 删除已继承的重复配置项
  - 保留 include 和 exclude 配置

## 4. 重构渲染进程配置

- [x] 4.1 更新 `tsconfig.renderer.json`
  - 添加 `"extends": "./tsconfig.base.json"`
  - 保留渲染进程特定配置: jsx, lib, types
  - 精简 paths 为: `@renderer/*` 和 `@shared/*`
  - 删除已继承的重复配置项
  - 保留 include 和 exclude 配置

## 5. 验证配置功能

- [x] 5.1 运行类型检查
  - 执行 `npx tsc --build` 验证无错误
  - 检查编译输出正确

- [x] 5.2 验证模块隔离
  - 尝试在主进程导入 `@preload/*` - 应该报错
  - 尝试在渲染进程导入 `@main/*` - 应该报错
  - 验证 `import type` 可以跨模块引用
  - 确认模块边界强制生效

- [x] 5.3 验证 IDE 功能
  - 确认类型提示功能正常
  - 测试路径别名导入
  - 验证类型跳转功能

- [x] 5.4 验证增量编译
  - 运行多次 `tsc --build` 确认增量编译正常
  - 检查编译性能

## 6. 清理生成的文件

- [x] 6.1 清理编译输出
  - 检查 src/ 目录确认无 .js 和 .d.ts 文件
  - 如有遗留编译文件则删除
  - 验证 noEmit 生效
