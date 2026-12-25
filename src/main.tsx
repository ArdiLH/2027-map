import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import Auth from './Auth'
import { ThemeProvider } from './theme'
import { UIProvider } from './ui'
import './index.css'

if (import.meta.env.PROD && 'serviceWorker' in navigator)
  addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <UIProvider>
        <HashRouter>
          <Auth>
            <App />
          </Auth>
        </HashRouter>
      </UIProvider>
    </ThemeProvider>
  </React.StrictMode>
)