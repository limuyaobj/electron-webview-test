import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router'
import styles from './UrlInput.module.scss'

function UrlInput() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  // 验证 URL 格式
  const isValidUrl = (string: string): boolean => {
    try {
      new URL(string)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    // 清除之前的错误
    setError('')

    // 验证 URL
    if (!url.trim()) {
      setError('请输入 URL')
      return
    }

    if (!isValidUrl(url)) {
      setError('请输入有效的 URL(例如: https://example.com)')
      return
    }

    // 跳转到 WebView 页面,通过 state 传递 URL
    navigate('/webview-display', { state: { url } })
  }

  return (
    <div className={styles.urlInput}>
      <div className={styles.container}>
        <h2>输入网页地址</h2>
        <p className={styles.description}>请输入您想要在 WebView 中加载的网页地址</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="url-input">URL 地址</label>
            <input
              id="url-input"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className={styles.input}
              autoComplete="off"
            />
            {error && <p className={styles.error}>{error}</p>}
          </div>

          <button type="submit" className={styles.submitButton}>
            确定加载
          </button>
        </form>
      </div>
    </div>
  )
}

export default UrlInput
