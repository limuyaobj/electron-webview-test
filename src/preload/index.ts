import { contextBridge, ipcRenderer } from 'electron'

// 定义暴露给渲染进程的API接口
export interface ElectronAPI {
  platform: string
  versions: {
    chrome: string
    electron: string
    node: string
  }
}

// 暴露API到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: process.versions,

  // 示例: 暴露一个简单的IPC调用方法
  sendMessage: (message: string) => {
    ipcRenderer.send('message', message)
  }
} as ElectronAPI)

// TypeScript类型声明 - 扩展window对象
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
