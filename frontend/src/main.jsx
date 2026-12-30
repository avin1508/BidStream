import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './app/store.js'
import App from './App.jsx'
import './index.css'

if (import.meta.env.VITE_USE_MOCKS === 'true') {
  // Wait for the mock server, or the first requests would miss it.
  const { worker } = await import('./api/mocks/browser.js')
  await worker.start()
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
