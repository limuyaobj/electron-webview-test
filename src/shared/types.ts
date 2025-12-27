/**
 * Preload 脚本通过 contextBridge 暴露给渲染进程的 API 接口
 */
export interface ElectronAPI {
  /** 当前操作系统平台 */
  platform: string
  /** Electron 及其依赖的版本信息 */
  versions: {
    /** Chrome 版本 */
    chrome: string
    /** Electron 版本 */
    electron: string
    /** Node.js 版本 */
    node: string
  }
  /** 发送消息到主进程的 IPC 方法 */
  sendMessage?: (message: string) => void
}
