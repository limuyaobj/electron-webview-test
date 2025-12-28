# webview-navigation Specification Delta

## MODIFIED Requirements

### Requirement: URL 输入页面
UrlInput 页面 SHALL 提供用户界面用于输入要加载的网页 URL,或从本地文件系统选择 HTML 文件。

#### Scenario: 页面组件
- **WHEN** 访问 `/url-input` 路由
- **THEN** 渲染 UrlInput 组件
- **AND** 组件位于 `src/renderer/src/pages/UrlInput.tsx`

#### Scenario: 表单元素
- **WHEN** URL 输入页面加载
- **THEN** 页面包含:
  - 一个文本输入框用于输入 URL
  - 一个"选择本地文件"按钮用于打开文件选择对话框
  - 一个确认按钮用于提交 URL
  - 适当的表单样式

#### Scenario: URL 验证
- **WHEN** 用户输入无效的 URL 格式
- **THEN** 显示错误提示信息
- **AND** 阻止提交跳转
- **AND** 验证逻辑支持 `file://` 协议

#### Scenario: 成功导航
- **WHEN** 用户输入有效的 URL 并点击确认按钮
- **THEN** 跳转到 `/webview-display` 页面
- **AND** URL 参数通过 query 参数或 state 传递

## ADDED Requirements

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
