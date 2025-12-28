/**
 * 验证 URL 是否为有效的格式
 * 支持: https://, http://, file://, webapp://
 */
export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ['https:', 'http:', 'file:', 'webapp:'].includes(parsed.protocol as string)
  } catch {
    return false
  }
}

/**
 * 获取 URL 的友好格式
 */
export function getUrlDisplayName(url: string): string {
  try {
    const parsed = new URL(url)
    switch (parsed.protocol) {
      case 'webapp:':
        return `WebApp: ${parsed.hostname}${parsed.pathname}`
      case 'file:':
        return `本地文件: ${parsed.pathname}`
      default:
        return url
    }
  } catch {
    return url
  }
}
