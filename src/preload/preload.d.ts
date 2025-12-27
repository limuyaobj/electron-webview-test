import type { ElectronAPI } from "@shared/types";

// 类型声明 - 扩展 Window 接口
declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}
