import { Link } from 'react-router'
import styles from './Home.module.scss'

function Home() {
  // 安全检查:确保 electronAPI 存在
  if (!window.electronAPI) {
    return <div className={styles.home}>Loading...</div>
  }

  return (
    <div className={styles.home}>
      <h2>欢迎使用 Electron + React</h2>
      <p>这是一个使用以下技术构建的 Electron 应用:</p>
      <ul>
        <li>Electron 39.2.7</li>
        <li>React 19.2.3</li>
        <li>React Router 7.11.0</li>
        <li>TypeScript 5.9.3</li>
        <li>electron-vite 5.0.0</li>
        <li>Sass (CSS Modules)</li>
      </ul>
      <div className={styles.actions}>
        <Link to="/url-input" className={styles.primaryButton}>
          打开 WebView 加载器
        </Link>
      </div>
      <div className={styles.info}>
        <h3>系统信息</h3>
        <p>平台: {window.electronAPI.platform}</p>
        <p>Node版本: {window.electronAPI.versions.node}</p>
        <p>Electron版本: {window.electronAPI.versions.electron}</p>
        <p>Chrome版本: {window.electronAPI.versions.chrome}</p>
      </div>
    </div>
  )
}

export default Home
