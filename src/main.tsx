import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import Auth from './Auth'
import { ThemeProvider } from './theme'
import { UIProvider } from './ui'
import './index.css'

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
