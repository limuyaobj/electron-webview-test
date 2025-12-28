## Context

当前项目使用 `file://` 协议加载本地 HTML 文件,但该协议存在诸多限制:
- 无法使用 Web Storage API (localStorage, sessionStorage)
- 无法使用 Service Workers
- Fetch API 不可用或受限
- CORS 策略过于严格
- 相对路径解析存在兼容性问题

为了解决这些问题,我们需要实现一个自定义协议 `webapp://`,该协议将具有与 `https://` 相同的特权,从而解锁所有现代 Web 特性。

## Goals / Non-Goals

### Goals
- 实现具有完整 Web API 支持的自定义协议
- 提供安全的本地 Web 应用加载机制
- 保持与现有功能的向后兼容性
- 实现清晰的文件组织结构

### Non-Goals
- 不实现 webapp manifest 或元数据管理
- 不限制可访问的文件类型(灵活性和安全性平衡)
- 不实现 webapp 的配置文件支持
- 不实现 webapp 的热重载或开发工具集成
- 不移除现有的 `file://` 协议支持

## Decisions

### Decision 1: 使用 protocol.handle 而非已弃用的 API

**选择**: 使用 `protocol.handle` API

**理由**:
- `protocol.handle` 是 Electron 推荐的现代 API
- 旧的 `registerFileProtocol`, `registerHttpProtocol`, `registerStreamProtocol` 已被标记为弃用
- `protocol.handle` 提供更灵活的响应机制,支持 Response 对象

**替代方案**:
- 使用旧的 `registerFileProtocol`: 功能有限,已弃用

### Decision 2: 协议权限配置

**选择**: 配置 `standard: true, secure: true, supportFetchAPI: true, stream: true`

**理由**:
- `standard`: 启用标准 URL 解析,支持相对路径
- `secure`: 标记为安全协议,启用更多 Web 特性
- `supportFetchAPI`: 允许使用 Fetch API
- `stream`: 支持媒体流传输(视频/音频)

**不使用**:
- `bypassCSP`: 不需要绕过 CSP,由应用自己控制
- `supportSW`: 暂不需要 Service Worker 支持

### Decision 3: URL 格式设计

**选择**: `webapp://[appname]/[path]`

**示例**:
- `webapp://app2/index.html` → `<project>/webapps/app2/index.html`
- `webapp://app2/static/logo.png` → `<project>/webapps/app2/static/logo.png`

**理由**:
- 简洁直观,易于理解
- appname 作为命名空间,避免应用间冲突
- 支持嵌套路径结构

**替代方案**:
- `webapp://[appname].[path]`: 使用点分隔,不够直观
- `webapp:///[appname]/[path]`: 额外的斜杠不必要

### Decision 4: 文件组织结构

**选择**:
```
src/
  main/
    protocols/
      webapp-protocol.ts    # 协议处理逻辑
      index.ts              # 导出所有协议(便于扩展)
    index.ts                # 主进程入口
```

**理由**:
- 将协议处理逻辑模块化,便于维护和测试
- 为未来添加其他协议预留空间
- 保持主入口文件简洁

**webapps 目录配置**:
- 默认路径: `<项目根目录>/webapps/`
- 支持通过环境变量 `WEBAPPS_DIR` 自定义目录
- 支持在开发/生产环境使用不同配置

**Session 隔离**:
- WebView 使用专用 partition: `persist:webview`
- 协议处理器仅注册在该 partition 的 session 上
- 主窗口使用默认 session,不受协议处理影响
- 确保协议处理仅对 WebView 生效

### Decision 5: 安全实现

**路径验证**:
- 使用 `path.relative()` 检测路径遍历
- 拒绝包含 `..` 的路径
- 限制访问范围为 webapps 目录
- 对路径进行规范化处理,防止 URL 编码绕过
- 验证最终解析的路径必须在 webapps 目录内

**防止路径编码绕过**:
- 对 URL 进行解码处理(`decodeURIComponent`)
- 检测多层编码攻击(如 `%252e%252e` → `..`)
- 拒绝包含 null 字节的路径
- 验证路径字符集的合法性

**文件类型限制**:
- 不限制文件类型(灵活性优先)
- 通过 Content-Type 正确标识文件类型
- 未来可添加白名单机制

## Risks / Trade-offs

### Risk 1: 路径遍历攻击

**风险**: 恶意 webapp 可能尝试访问 webapps 目录外的文件

**攻击向量**:
- 使用 `..` 父目录引用
- URL 编码绕过(如 `%2e%2e` → `..`)
- 多层编码绕过(如 `%252e%252e`)
- 绝对路径拼接
- Null 字节注入

**缓解措施**:
- 使用 `path.resolve()` 和 `path.normalize()` 进行路径规范化
- 使用 `path.relative()` 验证最终路径是否在 webapps 目录内
- 对 URL 进行完整解码,检测多层编码
- 拒绝包含 null 字节的路径
- 验证路径字符串不包含绝对路径标记
- 实施白名单字符集验证

### Risk 2: 与现有代码的兼容性

**风险**: 新协议可能影响现有的 WebView 加载逻辑

**缓解措施**:
- 保留 `file://` 协议支持
- 仅扩展 URL 验证逻辑,不修改核心加载机制
- 充分测试各种 URL 格式

### Trade-off 1: 灵活性 vs 安全性

**选择**: 优先灵活性,不限制文件类型

**权衡**:
- 优点: 支持任意 Web 资源类型
- 缺点: 可能暴露非 Web 文件
- 缓解: 用户应控制 `webapps/` 目录内容

## Implementation Details

### 协议注册流程

```typescript
// 在 app ready 之前
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'webapp',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true
    }
  }
])
```

### 协议处理逻辑

**作用域**: 协议处理器仅注册在 WebView 专用的 session partition 上,确保只有 WebView 中的请求被处理。

```typescript
// 在 app ready 之后,为 WebView 专用的 session 注册协议处理器
const webViewPartition = 'persist:webview'
const webViewSession = session.fromPartition(webViewPartition)

webViewSession.protocol.handle('webapp', async (request) => {
  try {
    const url = new URL(request.url)
    const appName = url.hostname
    const pathname = url.pathname

    // 1. URL 解码,防止编码绕过
    const decodedPathname = decodeURIComponent(pathname)

    // 2. 检测 null 字节
    if (decodedPathname.includes('\0')) {
      return new Response('Bad Request: Null byte detected', { status: 400 })
    }

    // 3. 构建完整路径
    const requestedPath = path.normalize(
      path.resolve(WEBAPPS_DIR, appName, decodedPathname)
    )

    // 4. 验证路径是否在 webapps 目录内
    const relativePath = path.relative(WEBAPPS_DIR, requestedPath)

    // 5. 安全检查: 防止路径遍历
    if (
      relativePath.startsWith('..') ||
      path.isAbsolute(relativePath) ||
      !requestedPath.startsWith(WEBAPPS_DIR)
    ) {
      return new Response('Forbidden: Path traversal detected', { status: 403 })
    }

    // 6. 检查文件是否存在
    if (!existsSync(requestedPath)) {
      return new Response('Not Found', { status: 404 })
    }

    // 7. 返回文件
    const fileUrl = pathToFileURL(requestedPath).toString()
    return net.fetch(fileUrl)
  } catch (error) {
    return new Response('Internal Server Error', { status: 500 })
  }
})
```

**WebView 配置**:

```typescript
// 在 WebViewDisplay 组件中,确保 WebView 使用正确的 partition
<webview
  src={url}
  partition="persist:webview"  // 使用专用 partition
  // 其他属性...
></webview>
```

**注意事项**:
- 协议处理器仅注册在 `persist:webview` partition 的 session 上
- 主窗口使用默认 session(不指定 partition),完全不受影响
- WebView 必须设置 `partition="persist:webview"` 属性
- 这种隔离确保了协议处理只对 WebView 生效,提供了更好的安全性和可维护性

### Webapps 目录配置

```typescript
// 从环境变量获取 webapps 目录,默认为项目根目录下的 webapps/
const WEBAPPS_DIR = process.env.WEBAPPS_DIR
  ? path.resolve(process.env.WEBAPPS_DIR)
  : path.join(getProjectRoot(), 'webapps')

// 在开发环境中可以覆盖
if (!app.isPackaged && process.env.DEV_WEBAPPS_DIR) {
  WEBAPPS_DIR = path.resolve(process.env.DEV_WEBAPPS_DIR)
}
```

### URL 验证更新

```typescript
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ['https:', 'http:', 'file:', 'webapp:'].includes(parsed.protocol as string)
  } catch {
    return false
  }
}
```

## Migration Plan

**步骤**:
1. 实现协议注册和处理逻辑
2. 更新 URL 验证以支持 webapp 协议
3. 更新 UI 提示信息
4. 测试各种场景
5. 文档更新

**回滚**: 如果出现问题,可以禁用协议注册,不影响现有功能

## Open Questions

暂无 - 所有关键决策已完成

## Testing Strategy

### 单元测试
- 路径验证逻辑测试
- URL 解析测试
- 安全边界测试

### 集成测试
- 加载简单的 HTML 页面
- 加载包含相对资源的页面
- 测试 Web Storage API 可用性
- 测试与 file:// 协议的兼容性

### 安全测试
- 尝试路径遍历攻击(`../`, `..\\`)
- 尝试 URL 编码绕过(`%2e%2e`, `%252e%252e`)
- 尝试绝对路径拼接(`/etc/passwd`)
- 尝试 null 字节注入(`test.txt%00.html`)
- 尝试访问 webapps 目录外的文件
- 测试各种边界情况和畸形 URL
