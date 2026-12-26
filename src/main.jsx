import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { StoreProvider } from './lib/store'
import App from './App'
import './index.css'

class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page text-center">
        <h1 className="mb-3 text-2xl font-bold">Something went wrong</h1>
        <button className="btn-primary" onClick={() => { try { localStorage.clear() } catch { /* ignore */ } location.reload() }}>Reset and reload</button>
      </div>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <StoreProvider><App /></StoreProvider>
      </HashRouter>
    </ErrorBoundary>
  </StrictMode>,
)
