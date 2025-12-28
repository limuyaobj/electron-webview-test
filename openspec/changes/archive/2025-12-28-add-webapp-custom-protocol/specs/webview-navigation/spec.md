## ADDED Requirements

### Requirement: 自定义协议 webapp://
应用 SHALL 注册自定义协议 `webapp://` 用于加载项目 `webapps/` 目录下的本地 Web 应用,该协议 SHALL 具有与 `https://` 相同的权限和能力。

#### Scenario: 协议注册
- **WHEN** 应用启动时
- **THEN** 在 app ready 事件之前注册 `webapp://` 协议
- **AND** 配置协议权限包括: standard, secure, supportFetchAPI, stream
- **AND** 协议可以绕过 Content Security Policy 限制

#### Scenario: 协议请求处理
- **WHEN** WebView 或 BrowserWindow 请求 `webapp://` 协议的资源
- **THEN** 协议处理器拦截请求
- **AND** 从 URL 中提取应用名称和资源路径
- **AND** 将路径映射到项目根目录的 `webapps/` 子目录
- **AND** 返回对应的文件内容

#### Scenario: URL 映射规则
- **WHEN** 请求 `webapp://appname/path/to/resource.html`
- **THEN** 映射到 `<项目根目录>/webapps/appname/path/to/resource.html`
- **AND** 支持相对路径的资源加载(如 `./style.css`, `../script.js`)

#### Scenario: 安全路径验证
- **WHEN** 请求的路径包含 `..` 或绝对路径尝试
- **THEN** 协议处理器拒绝请求
- **AND** 返回 400 错误状态
- **AND** 防止访问 `webapps/` 目录外的文件

#### Scenario: Content-Type 设置
- **WHEN** 返回文件内容
- **THEN** 根据文件扩展名设置正确的 Content-Type
- **AND** 支持 HTML, CSS, JS, JSON, 图片等多种文件类型
- **AND** 未知类型默认使用 `application/octet-stream`

### Requirement: webapp 协议 URL 验证
UrlInput 页面 SHALL 支持 `webapp://` 协议的 URL 格式验证。

#### Scenario: webapp URL 格式验证
- **WHEN** 用户输入 `webapp://` 协议的 URL
- **THEN** 验证 URL 格式为 `webapp://[appname]/[path]`
- **AND** appname 部分不能为空
- **AND** 接受有效的 webapp URL

#### Scenario: webapp URL 错误提示
- **WHEN** 用户输入格式错误的 webapp URL
- **THEN** 显示错误提示信息
- **AND** 提示信息包含正确的 webapp URL 格式示例
- **AND** 阻止提交跳转

#### Scenario: UI 提示信息更新
- **WHEN** UrlInput 页面加载
- **THEN** URL 输入框的 placeholder 包含 webapp 协议示例
- **AND** 提示文本说明可以使用 webapp 协议加载本地应用

## MODIFIED Requirements

### Requirement: URL 输入页面
UrlInput 页面 SHALL 提供用户界面用于输入要加载的网页 URL,或从本地文件系统选择 HTML 文件,并支持 `webapp://` 自定义协议。

#### Scenario: URL 格式支持
- **WHEN** 用户输入 URL
- **THEN** 验证逻辑接受以下协议格式:
  - `https://` - 标准 HTTPS 协议
  - `http://` - 标准 HTTP 协议
  - `file://` - 本地文件协议
  - `webapp://` - 自定义本地应用协议

#### Scenario: 无效 URL 提示
- **WHEN** 用户输入无效的 URL 格式
- **THEN** 显示错误提示信息
- **AND** 错误信息包含所有支持的协议示例
- **AND** 阻止提交跳转

### Requirement: WebView 展示页面
WebView 展示页面 SHALL 使用 Electron 的 `<webview>` 标签加载用户指定的网页,支持多种协议包括自定义 `webapp://` 协议。

#### Scenario: 加载 webapp 协议页面
- **WHEN** 用户输入 `webapp://` 协议的 URL 并提交
- **THEN** WebView 成功加载该 URL
- **AND** 正确显示 webapp 应用的内容
- **AND** 支持加载相对路径的资源

#### Scenario: webapp 协议的 Web Storage 支持
- **WHEN** webapp 协议加载的应用尝试使用 localStorage 或 sessionStorage
- **THEN** Web Storage API 正常工作
- **AND** 与 `https://` 协议具有相同的权限
