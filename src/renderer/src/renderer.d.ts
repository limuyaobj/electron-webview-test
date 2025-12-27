/**
 * 从 preload 脚本暴露的 API 类型定义
 * 与 @shared/types 保持一致
 */
import type { ElectronAPI } from '@shared/types'

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
