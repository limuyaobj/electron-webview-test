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
UrlInput 页面 SHALL 提供用户界面用于输入要加载的网页 URL。

#### Scenario: 页面组件
- **WHEN** 访问 `/url-input` 路由
- **THEN** 渲染 UrlInput 组件
- **AND** 组件位于 `src/renderer/src/pages/UrlInput.tsx`

#### Scenario: 表单元素
- **WHEN** URL 输入页面加载
- **THEN** 页面包含:
  - 一个文本输入框用于输入 URL
  - 一个确认按钮用于提交 URL
  - 适当的表单样式

#### Scenario: URL 验证
- **WHEN** 用户输入无效的 URL 格式
- **THEN** 显示错误提示信息
- **AND** 阻止提交跳转

#### Scenario: 成功导航
- **WHEN** 用户输入有效的 URL 并点击确认按钮
- **THEN** 跳转到 `/webview-display` 页面
- **AND** URL 参数通过 query 参数或 state 传递

### Requirement: WebView 展示页面
WebViewDisplay 页面 SHALL 使用 Electron 的 `<webview>` 标签加载用户指定的网页。

#### Scenario: 页面组件
- **WHEN** 访问 `/webview-display` 路由
- **THEN** 渲染 WebViewDisplay 组件
- **AND** 组件位于 `src/renderer/src/pages/WebViewDisplay.tsx`

#### Scenario: WebView 标签使用
- **WHEN** WebViewDisplay 组件加载
- **THEN** 页面包含 `<webview>` 标签
- **AND** src 属性设置为用户输入的 URL

#### Scenario: URL 参数获取
- **WHEN** WebViewDisplay 页面加载
- **THEN** 从路由参数获取要加载的 URL
- **AND** URL 来自前一个页面传递的参数

#### Scenario: 错误处理
- **WHEN** WebView 加载失败
- **THEN** 显示友好的错误信息
- **AND** 提供返回首页或重新输入 URL 的选项

#### Scenario: 安全配置
- **WHEN** 使用 `<webview>` 标签
- **THEN** 设置必要的安全属性:
  - `allowpopups` 根据需求配置
  - 实施适当的内容安全策略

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

