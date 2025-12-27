# Change: 添加 WebView 路由功能

## Why
当前应用只有一个首页,缺少 WebView 加载功能的实现。为了测试和探索 Electron 中的 WebView 功能,需要添加填写 URL 的页面和展示 WebView 的页面。

## What Changes
- 新增 URL 输入页面 (`/url-input`),允许用户输入要加载的网页路径
- 新增 WebView 展示页面 (`/webview-display`),使用 `<webview>` 标签加载用户输入的 URL
- 在首页添加导航按钮,跳转到 URL 输入页面
- 实现 URL 参数传递机制,从输入页面传递到 WebView 页面

## Impact
- 受影响的规格: react-ui
- 受影响的代码:
  - src/renderer/src/App.tsx (添加新路由)
  - src/renderer/src/pages/Home.tsx (添加导航按钮)
  - 新建 src/renderer/src/pages/UrlInput.tsx (URL 输入页面)
  - 新建 src/renderer/src/pages/WebViewDisplay.tsx (WebView 展示页面)
