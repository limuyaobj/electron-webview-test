import { app, BrowserWindow, ipcMain, dialog, protocol } from 'electron'
import { fileURLToPath } from 'url'
import { join } from 'path'
import { existsSync } from 'fs'
import { extname } from 'path'
import { registerWebappProtocol } from './protocols'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

let mainWindow: BrowserWindow | null = null

// 在 app ready 之前注册自定义协议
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

function createWindow(): BrowserWindow {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webviewTag: true, // 启用 webview 标签
      // Preload 脚本路径 (必须带 .js 扩展名)
      preload: join(__dirname, '../preload/index.js')
    }
  })

  // 开发环境加载 Vite 开发服务器,生产环境加载打包后的文件
  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  return mainWindow
}

app.whenReady().then(() => {
  createWindow()

  // 初始化 webapp 协议处理器
  registerWebappProtocol()

  // 注册文件选择 IPC 处理器
  ipcMain.handle('dialog:openFile', async () => {
    if (!mainWindow) {
      return { success: false, error: '主窗口未初始化' }
    }

    try {
      const result = await dialog.showOpenDialog(mainWindow, {
        title: '选择 HTML 文件',
        filters: [
          { name: 'HTML 文件', extensions: ['html', 'htm'] }
        ],
        properties: ['openFile']
      })

      // 用户取消了对话框
      if (result.canceled) {
        return { success: false, canceled: true }
      }

      const filePath = result.filePaths[0]

      // 验证文件路径
      if (!filePath || !existsSync(filePath)) {
        return { success: false, error: '文件路径无效' }
      }

      // 验证文件扩展名
      const ext = extname(filePath).toLowerCase()
      if (ext !== '.html' && ext !== '.htm') {
        return { success: false, error: '仅支持 HTML 文件' }
      }

      // 转换为 file:// URL 格式
      const fileUrl = `file://${filePath}`

      return { success: true, filePath: fileUrl }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '打开文件对话框失败'
      }
    }
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
