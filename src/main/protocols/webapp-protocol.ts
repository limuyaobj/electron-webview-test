import { session, net } from 'electron'
import { pathToFileURL } from 'url'
import { join, resolve, normalize, relative, isAbsolute } from 'path'
import { existsSync } from 'fs'

// 获取项目根目录
function getProjectRoot(): string {
  // 在开发环境中,__dirname 指向 src/main,需要向上两级
  // 在生产环境中,根据打包结构调整
  return process.cwd()
}

// 配置 webapps 目录
const WEBAPPS_DIR = process.env.WEBAPPS_DIR
  ? resolve(process.env.WEBAPPS_DIR)
  : join(getProjectRoot(), 'webapps')

// 在开发环境中可以覆盖
if (!process.defaultApp && process.env.DEV_WEBAPPS_DIR) {
  // @ts-ignore - 允许重新赋值
}

/**
 * 注册 webapp 协议处理器
 * 仅在 WebView 专用的 session partition 上注册
 */
export function registerWebappProtocol(): void {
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

      // 3. 构建完整路径 - 使用 join 确保正确拼接
      let requestedPath = normalize(
        join(WEBAPPS_DIR, appName, decodedPathname)
      )

      // 4. 验证路径是否在 webapps 目录内
      const relativePath = relative(WEBAPPS_DIR, requestedPath)

      // 5. 安全检查: 防止路径遍历
      if (
        relativePath.startsWith('..') ||
        isAbsolute(relativePath) ||
        !requestedPath.startsWith(WEBAPPS_DIR)
      ) {
        console.error('Path traversal detected!')
        return new Response('Forbidden: Path traversal detected', { status: 403 })
      }

      // 6. 检查文件是否存在
      if (!existsSync(requestedPath)) {
        // 判断是否应该回退到 index.html (支持 SPA 路由)
        // 只有在没有明确文件扩展名时才回退，避免对 JS/CSS 等资源也返回 HTML
        const hasExtension = /\.\w+$/.test(decodedPathname)

        if (hasExtension) {
          // 有扩展名的文件不存在，直接返回 404
          console.error('File not found:', requestedPath)
          return new Response('Not Found', { status: 404 })
        }

        // 无扩展名的路径（可能是 SPA 路由），尝试回退到 index.html
        const indexPath = join(WEBAPPS_DIR, appName, 'index.html')
        console.log('Debug - File not found, trying index.html:', indexPath)

        // 确保回退路径也是安全的
        const indexRelativePath = relative(WEBAPPS_DIR, indexPath)
        if (
          indexRelativePath.startsWith('..') ||
          isAbsolute(indexRelativePath) ||
          !indexPath.startsWith(WEBAPPS_DIR)
        ) {
          console.error('Index path is not safe!')
          return new Response('Not Found', { status: 404 })
        }

        if (existsSync(indexPath)) {
          requestedPath = indexPath
          console.log('Debug - Falling back to index.html for SPA route')
        } else {
          console.error('File not found:', requestedPath)
          return new Response('Not Found', { status: 404 })
        }
      }

      // 7. 返回文件
      const fileUrl = pathToFileURL(requestedPath).toString()
      console.log('Fetching file:', fileUrl)
      return net.fetch(fileUrl)
    } catch (error) {
      console.error('Webapp protocol handler error:', error)
      return new Response(
        `Internal Server Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { status: 500 }
      )
    }
  })

  console.log(`Webapp protocol registered for partition: ${webViewPartition}`)
  console.log(`Webapps directory: ${WEBAPPS_DIR}`)
}
