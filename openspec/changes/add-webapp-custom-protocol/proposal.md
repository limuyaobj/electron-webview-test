# Change: 实现 webapp:// 自定义协议支持

## Why
当前使用 `file://` 协议加载本地 Web 应用存在诸多限制:无法使用 Web Storage API、Service Workers、Fetch API,并且 CORS 和 CSP 策略过于严格。通过实现自定义协议 `webapp://` 可以获得与 `https://` 相同的权限和能力,解决这些限制并提供更好的开发体验。

## What Changes
- 在主进程注册 `webapp://` 自定义协议,赋予其与 `https://` 相同的特权
- 实现协议处理器,将 `webapp://` 请求映射到项目 `webapps/` 目录
- 使用 session partition (`persist:webview`) 隔离协议处理,仅对 WebView 生效
- 支持通过环境变量 `WEBAPPS_DIR` 配置 webapps 目录位置
- 实现多层安全检查,防止路径遍历、URL 编码绕过、null 字节注入等攻击
- 更新 URL 验证逻辑,支持 `webapp://` 协议格式
- 在 UrlInput 页面支持输入和验证 `webapp://` URL
- 为 WebView 组件配置专用 partition
- 保留现有的 `file://` 协议支持以保持向后兼容

## Impact
- 受影响的规范: webview-navigation
- 受影响的代码:
  - `src/main/index.ts` - 添加协议注册和初始化
  - `src/main/protocols/` - 新增协议处理模块
  - `src/renderer/src/pages/UrlInput.tsx` - 更新 URL 验证
  - `src/renderer/src/pages/WebViewDisplay.tsx` - 为 WebView 添加 partition 属性
  - `src/renderer/src/utils/` - 新增 URL 验证工具函数
- 安全考虑:
  - 使用 session partition 隔离协议处理,仅 WebView 受影响
  - 实施严格的路径验证,防止目录遍历
  - URL 解码和编码绕过检测
  - null 字节注入防护
  - 多层路径规范化检查
  - 最终路径必须在 webapps 目录内
  - 不限制文件类型(灵活性和安全性平衡)
