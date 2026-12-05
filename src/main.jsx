import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Bản đã đưa lên mạng: đăng ký "service worker" (public/sw.js) để web mở được cả khi mất mạng.
// Lúc chạy npm run dev thì không bật, để sửa code là thấy ngay.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Đợi trang tải xong để không tranh mạng với lần mở đầu tiên
  const register = () => navigator.serviceWorker.register('/sw.js').catch((err) => console.error(err))
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
