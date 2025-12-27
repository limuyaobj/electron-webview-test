// 从 preload 脚本暴露的 API 类型定义
export interface ElectronAPI {
  platform: string
  versions: {
    chrome: string
    electron: string
    node: string
  }
  sendMessage?: (message: string) => void
}

// 扩展 Window 接口
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
