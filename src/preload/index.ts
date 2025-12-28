import { contextBridge, ipcRenderer } from 'electron'
import type { ElectronAPI } from '@shared/types'

// 暴露API到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: process.versions,
  sendMessage: (message: string) => {
    ipcRenderer.send('message', message)
  },
  openFile: () => ipcRenderer.invoke('dialog:openFile')
} satisfies ElectronAPI)
