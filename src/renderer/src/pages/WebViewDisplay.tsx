import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import styles from './WebViewDisplay.module.scss'

function WebViewDisplay() {
  const location = useLocation()
  const navigate = useNavigate()
  const webviewRef = useRef<any>(null)
  const [url, setUrl] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  // 从路由 state 获取 URL
  useEffect(() => {
    const targetUrl = location.state?.url

    if (!targetUrl) {
      setError('未找到要加载的 URL')
      setIsLoading(false)
      return
    }

    setUrl(targetUrl)
  }, [location.state])

  // 监听 webview 加载事件
  useEffect(() => {
    const webview = webviewRef.current
    if (!webview || !url) return

    const handleLoad = () => {
      setIsLoading(false)
      setError('')
    }

    const handleFail = () => {
      setIsLoading(false)
      setError('网页加载失败,请检查 URL 是否正确')
    }

    webview.addEventListener('did-finish-load', handleLoad)
    webview.addEventListener('did-fail-load', handleFail)

    return () => {
      webview.removeEventListener('did-finish-load', handleLoad)
      webview.removeEventListener('did-fail-load', handleFail)
    }
  }, [url])

  const handleGoBack = () => {
    navigate('/url-input')
  }

  const handleGoHome = () => {
    navigate('/')
  }

  const handleOpenDevTools = () => {
    const webview = webviewRef.current
    if (webview) {
      webview.openDevTools()
    }
  }

  if (error && !url) {
    return (
      <div className={styles.webviewDisplay}>
        <div className={styles.container}>
          <div className={styles.errorContainer}>
            <h2>错误</h2>
            <p>{error}</p>
            <div className={styles.buttonGroup}>
              <button onClick={handleGoBack} className={styles.button}>
                返回输入页面
              </button>
              <button onClick={handleGoHome} className={styles.buttonSecondary}>
                返回首页
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.webviewDisplay}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <button onClick={handleGoBack} className={styles.backButton}>
            ← 返回
          </button>
          <div className={styles.urlDisplay}>
            <span className={styles.urlLabel}>加载地址:</span>
            <span className={styles.urlText}>{url}</span>
          </div>
          <button onClick={handleOpenDevTools} className={styles.devToolsButton}>
            🛠️ 开发者工具
          </button>
        </div>
      </div>

      <div className={styles.webviewContainer}>
        {isLoading && !error && (
          <div className={styles.loading}>
            <div className={styles.spinner}></div>
            <p>正在加载网页...</p>
          </div>
        )}

        {error && url && (
          <div className={styles.errorOverlay}>
            <div className={styles.errorContent}>
              <h3>加载失败</h3>
              <p>{error}</p>
              <div className={styles.buttonGroup}>
                <button onClick={handleGoBack} className={styles.button}>
                  重新输入
                </button>
                <button onClick={handleGoHome} className={styles.buttonSecondary}>
                  返回首页
                </button>
              </div>
            </div>
          </div>
        )}

        {url && (
          <webview
            ref={webviewRef}
            src={url}
            partition="persist:webview"
            className={`${styles.webview} ${isLoading ? styles.webviewHidden : ''}`}
          ></webview>
        )}
      </div>
    </div>
  )
}

export default WebViewDisplay
