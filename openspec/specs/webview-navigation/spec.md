# webview-navigation Specification

## Purpose
TBD - created by archiving change add-webview-feature. Update Purpose after archive.
## Requirements
### Requirement: WebView 导航路由
应用 SHALL 提供两个新路由用于 WebView 功能:URL 输入页面和 WebView 展示页面。

#### Scenario: 路由配置
- **WHEN** 应用启动
- **THEN** 路由配置包含:
  - `/url-input` - URL 输入页面
  - `/webview-display` - WebView 展示页面

#### Scenario: 首页导航入口
- **WHEN** 用户在首页
- **THEN** 显示一个导航按钮
- **AND** 点击按钮跳转到 URL 输入页面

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

### Requirement: React Router 参数传递
应用 SHALL 使用 React Router 的机制在页面间传递 URL 参数。

#### Scenario: 使用 useNavigate
- **WHEN** 从 UrlInput 跳转到 WebViewDisplay
- **THEN** 使用 `useNavigate` hook 进行导航
- **AND** 通过 state 或 search params 传递 URL

#### Scenario: 使用 useParams 或 useSearchParams
- **WHEN** WebViewDisplay 组件加载
- **THEN** 使用 `useSearchParams` 或 `useLocation` 获取传递的 URL
- **AND** 正确解析 URL 参数

### Requirement: 样式一致性
新页面组件 SHALL 使用 CSS Modules 和 SCSS,保持与现有样式一致。

#### Scenario: 样式文件
- **WHEN** 创建新的页面组件
- **THEN** 为每个组件创建对应的 `.module.scss` 文件
- **AND** 样式文件命名与组件文件匹配

#### Scenario: 样式导入
- **WHEN** 组件使用样式
- **THEN** 使用 `import styles from './ComponentName.module.scss'` 导入
- **AND** 通过 `styles.className` 引用样式类

### Requirement: 本地文件选择
UrlInput 页面 SHALL 提供从本地文件系统选择 HTML 文件的功能。

#### Scenario: 文件选择按钮
- **WHEN** URL 输入页面加载
- **THEN** 显示"选择本地文件"按钮
- **AND** 按钮位于 URL 输入框旁边

#### Scenario: 打开文件选择对话框
- **WHEN** 用户点击"选择本地文件"按钮
- **THEN** 调用 Electron 的 dialog API 打开文件选择对话框
- **AND** 对话框配置为仅允许选择 HTML 文件
- **AND** 文件过滤器包含 `.html` 和 `.htm` 扩展名

#### Scenario: 文件选择成功
- **WHEN** 用户在文件选择对话框中选择了一个 HTML 文件
- **THEN** 将文件路径转换为 `file://` URL 格式
- **AND** 自动填充到 URL 输入框
- **AND** 用户可以编辑或直接提交加载

#### Scenario: 文件选择取消
- **WHEN** 用户在文件选择对话框中点击取消
- **THEN** 关闭对话框
- **AND** URL 输入框保持之前的状态
- **AND** 不显示任何错误提示

### Requirement: 文件协议支持
WebView 展示页面 SHALL 支持加载本地文件系统中的 HTML 文件。

#### Scenario: 加载 file:// URL
- **WHEN** 用户通过文件选择功能选择了本地 HTML 文件
- **AND** 提交加载到 WebView
- **THEN** WebView 成功加载 `file://` URL
- **AND** 正确显示本地 HTML 内容

#### Scenario: WebView 安全配置
- **WHEN** 使用 `<webview>` 标签加载 `file://` URL
- **THEN** 设置必要的安全属性:
  - `allowpopups` 根据需求配置
  - 确保本地文件在隔离的渲染进程中加载
  - 禁止本地文件访问其他本地资源(除非显式允许)

### Requirement: IPC 通信
应用 SHALL 使用 IPC 机制在渲染进程和主进程之间通信,以实现文件选择功能。

#### Scenario: 主进程 IPC 处理器
- **WHEN** 主进程启动
- **THEN** 注册 `dialog:open-file` IPC 处理器
- **AND** 处理器配置为仅接受 HTML 文件
- **AND** 返回选中的文件路径或取消信号

#### Scenario: 渲染进程调用
- **WHEN** 用户点击"选择本地文件"按钮
- **THEN** 渲染进程通过 IPC 调用主进程的文件选择对话框
- **AND** 等待主进程返回结果
- **AND** 处理返回的文件路径或错误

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

