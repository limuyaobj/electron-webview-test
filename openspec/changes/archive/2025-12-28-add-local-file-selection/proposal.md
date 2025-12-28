# Change: 为 UrlInput 添加本地文件选择功能

## Why
当前 UrlInput 组件仅支持通过手动输入 URL 来加载网页,用户无法方便地从本地文件系统选择 HTML 文件进行预览。在开发调试场景中,用户经常需要加载本地 HTML 文件,手动输入 `file://` 路径非常不便且容易出错。

## What Changes
- 在 UrlInput 组件添加"选择本地文件"按钮
- 集成 Electron 的 dialog API 打开文件选择对话框
- 支持选择 HTML 文件并自动转换为 `file://` URL 格式
- 保留现有的手动 URL 输入功能
- 添加文件类型过滤(HTML 文件)

## Impact
- 受影响的规范: webview-navigation
- 受影响的代码:
  - `src/renderer/src/pages/UrlInput.tsx` - 添加文件选择按钮和处理逻辑
  - `src/main/index.ts` - 添加文件选择 IPC 处理器(如果需要)
  - `src/renderer/src/pages/UrlInput.module.scss` - 添加新按钮样式
- 安全考虑: 仅允许选择 HTML 文件,不执行其他潜在危险文件类型
