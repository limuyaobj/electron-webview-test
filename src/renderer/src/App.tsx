import { BrowserRouter, Routes, Route } from 'react-router'
import Home from './pages/Home'
import UrlInput from './pages/UrlInput'
import WebViewDisplay from './pages/WebViewDisplay'
import styles from './App.module.scss'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* WebViewDisplay 页面独立全屏显示 */}
        <Route path="/webview-display" element={<WebViewDisplay />} />

        {/* 其他页面使用标准布局 */}
        <Route
          path="/*"
          element={
            <div className={styles.container}>
              <header className={styles.header}>
                <h1>Electron WebView Test</h1>
              </header>
              <main className={styles.main}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/url-input" element={<UrlInput />} />
                </Routes>
              </main>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
