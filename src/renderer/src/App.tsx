import { BrowserRouter, Routes, Route } from 'react-router'
import Home from './pages/Home'
import styles from './App.module.scss'

function App() {
  return (
    <BrowserRouter>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1>Electron WebView Test</h1>
        </header>
        <main className={styles.main}>
          <Routes>
            <Route path="/" element={<Home />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
