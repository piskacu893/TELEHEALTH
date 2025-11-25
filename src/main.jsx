import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // <-- 1. IMPORT INI
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter> {/* <-- 2. BUNGKUS APP DENGAN INI */}
      <App />
    </BrowserRouter> {/* <-- 3. JANGAN LUPA PENUTUPNYA */}
  </StrictMode>,
)