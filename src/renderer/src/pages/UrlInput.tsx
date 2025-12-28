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
      const urlObj = new URL(string)
      // 支持 http, https, file 协议
      return ['http:', 'https:', 'file:'].includes(urlObj.protocol)
    } catch {
      return false
    }
  }

  // 处理文件选择
  const handleFileSelect = async () => {
    setError('')

    if (!window.electronAPI?.openFile) {
      setError('文件选择功能不可用')
      return
    }

    try {
      const result = await window.electronAPI.openFile()

      if (result.canceled) {
        // 用户取消,不显示错误
        return
      }

      if (!result.success) {
        setError(result.error || '选择文件失败')
        return
      }

      if (result.filePath) {
        setUrl(result.filePath)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '选择文件时发生错误')
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    // 清除之前的错误
    setError('')

    // 验证 URL
    if (!url.trim()) {
      setError('请输入 URL 或选择本地文件')
      return
    }

    if (!isValidUrl(url)) {
      setError('请输入有效的 URL(例如: https://example.com 或 file:///path/to/file.html)')
      return
    }

    // 跳转到 WebView 页面,通过 state 传递 URL
    navigate('/webview-display', { state: { url } })
  }

  return (
    <div className={styles.urlInput}>
      <div className={styles.container}>
        <h2>输入网页地址</h2>
        <p className={styles.description}>请输入您想要在 WebView 中加载的网页地址,或选择本地 HTML 文件</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="url-input">URL 地址</label>
            <input
              id="url-input"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com 或 file://..."
              className={styles.input}
              autoComplete="off"
            />
            {error && <p className={styles.error}>{error}</p>}
          </div>

          <div className={styles.buttonGroup}>
            <button type="button" onClick={handleFileSelect} className={styles.fileButton}>
              选择本地文件
            </button>
            <button type="submit" className={styles.submitButton}>
              确定加载
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UrlInput
