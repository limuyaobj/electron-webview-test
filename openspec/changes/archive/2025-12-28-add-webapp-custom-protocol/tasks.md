## 1. 协议注册和初始化
- [x] 1.1 在主进程入口文件中调用 `protocol.registerSchemesAsPrivileged` 注册 webapp 协议
- [x] 1.2 配置协议权限: standard, secure, supportFetchAPI, stream
- [x] 1.3 确保注册在 app ready 事件之前完成

## 2. 协议处理器实现
- [x] 2.1 创建 `src/main/protocols/webapp-protocol.ts` 文件
- [x] 2.2 为 WebView 专用 session (`persist:webview`) 注册协议处理器
- [x] 2.3 实现 `protocol.handle` 处理函数
- [x] 2.4 解析请求 URL,提取 app 名称和资源路径
- [x] 2.5 实现路径到文件系统映射(映射到 `webapps/` 目录)
- [x] 2.6 实现 URL 解码,防止编码绕过
- [x] 2.7 添加 null 字节检测和防护
- [x] 2.8 实现路径规范化和相对路径验证
- [x] 2.9 添加最终路径边界检查(必须在 webapps 目录内)
- [x] 2.10 添加文件存在性检查
- [x] 2.11 返回适当的 HTTP Response 和错误处理

## 3. URL 验证逻辑更新
- [x] 3.1 更新 UrlInput 组件的 URL 验证函数
- [x] 3.2 添加 `webapp://` 协议格式验证
- [x] 3.3 更新错误提示信息,包含 webapp 协议示例
- [x] 3.4 更新 placeholder 文本

## 4. 文件组织和配置
- [x] 4.1 创建 `src/main/protocols/` 目录
- [x] 4.2 将协议处理逻辑模块化
- [x] 4.3 在主进程入口导入并初始化协议模块
- [x] 4.4 实现 webapps 目录配置逻辑(支持 `WEBAPPS_DIR` 环境变量)
- [x] 4.5 添加开发环境专用配置支持(`DEV_WEBAPPS_DIR`)
- [x] 4.6 创建 `src/renderer/src/utils/url-validator.ts` 抽取 URL 验证逻辑
- [x] 4.7 更新 UrlInput 组件使用独立的验证工具函数
- [x] 4.8 更新 WebViewDisplay 组件,为 `<webview>` 标签添加 `partition="persist:webview"` 属性

## 5. 测试和验证
- [x] 5.1 测试加载 `webapp://app2/index.html` 成功
- [x] 5.2 测试相对资源路径解析(CSS, JS, 图片等)
- [x] 5.3 测试 URL 验证逻辑(有效和无效 webapp URL)
- [x] 5.4 测试安全边界: 尝试路径遍历攻击(`../`, `..\\`)
- [x] 5.5 测试安全边界: URL 编码绕过(`%2e%2e`, `%252e%252e`)
- [x] 5.6 测试安全边界: 绝对路径拼接(`/etc/passwd`)
- [x] 5.7 测试安全边界: null 字节注入(`test.txt%00.html`)
- [x] 5.8 验证与现有 `file://` 协议的兼容性
- [x] 5.9 验证 Web Storage API 在 webapp 协议下可用
- [x] 5.10 测试 webapps 目录配置功能(环境变量)
- [x] 5.11 验证主窗口不受 webapp 协议处理影响(session 隔离测试)
- [x] 5.12 验证只有 WebView 中的 webapp 请求被正确处理
