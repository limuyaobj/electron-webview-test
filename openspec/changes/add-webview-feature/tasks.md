# Implementation Tasks

## 1. 创建页面组件
- [ ] 1.1 创建 UrlInput 页面组件
  - 创建 src/renderer/src/pages/UrlInput.tsx
  - 创建 src/renderer/src/pages/UrlInput.module.scss
  - 实现表单:包含 URL 输入框和确认按钮
  - 添加表单验证:确保 URL 格式有效
  - 实现导航逻辑:点击确认后跳转到 WebView 页面并传递 URL 参数

- [ ] 1.2 创建 WebViewDisplay 页面组件
  - 创建 src/renderer/src/pages/WebViewDisplay.tsx
  - 创建 src/renderer/src/pages/WebViewDisplay.module.scss
  - 使用 `<webview>` 标签加载外部网页
  - 从 URL 参数获取要加载的地址
  - 添加错误处理:处理无效 URL 或加载失败的情况

## 2. 更新路由配置
- [ ] 2.1 在 App.tsx 中添加新路由
  - 添加 `/url-input` 路由,指向 UrlInput 组件
  - 添加 `/webview-display` 路由,指向 WebViewDisplay 组件
  - 确保 URL 参数正确传递

## 3. 更新首页
- [ ] 3.1 在 Home.tsx 中添加导航按钮
  - 添加一个按钮组件
  - 使用 React Router 的 Link 组件跳转到 `/url-input`
  - 应用样式使其与现有 UI 一致

## 4. 验证功能
- [ ] 4.1 测试 URL 输入流程
  - 验证可以正常访问 URL 输入页面
  - 验证输入有效 URL 后能正确跳转
  - 验证输入无效 URL 时显示错误提示

- [ ] 4.2 测试 WebView 加载
  - 验证 WebView 页面能正确接收 URL 参数
  - 验证 `<webview>` 标签能正常加载外部网页
  - 验证常见网站(如 https://example.com)能正常显示
