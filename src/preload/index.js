import { contextBridge, ipcRenderer } from 'electron';
// 暴露API到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
    platform: process.platform,
    versions: process.versions,
    // 示例: 暴露一个简单的IPC调用方法
    sendMessage: (message) => {
        ipcRenderer.send('message', message);
    }
});
