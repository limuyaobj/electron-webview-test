import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'url';
import { join } from 'path';
const __dirname = fileURLToPath(new URL('.', import.meta.url));
let mainWindow = null;
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            // preload 文件在 out/preload/index.js,需要从 out/main/ 回到 out/ 再进入 preload
            preload: join(__dirname, '..', 'preload', 'index.js')
        }
    });
    // 开发环境加载 Vite 开发服务器,生产环境加载打包后的文件
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173/');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(__dirname + '/renderer/index.html');
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
    return mainWindow;
}
app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
