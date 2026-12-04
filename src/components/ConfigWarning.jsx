import { invalidKeys, missingKeys } from '../firebase.js'
import Brand from './Brand.jsx'
import { AlertIcon } from './Icons.jsx'

// Hiện khi thiếu hoặc sai cấu hình Firebase (file .env.local)
function ConfigWarning() {
  return (
    <main className="setup">
      <Brand size="lg" />

      <section className="setup-card">
        <h1 className="setup-title">
          <AlertIcon />
          Chưa kết nối được Firebase
        </h1>
        {missingKeys.length > 0 && (
          <p>
            Còn thiếu: <code>{missingKeys.join(', ')}</code>
          </p>
        )}
        {invalidKeys.length > 0 && (
          <p>
            Thừa dấu ngoặc kép, dấu phẩy hoặc dấu cách ở: <code>{invalidKeys.join(', ')}</code>
          </p>
        )}
        <ol className="setup-steps">
          <li>
            Mở file <code>.env.local</code> (xem mẫu trong <code>.env.example</code>).
          </li>
          <li>Điền đủ các mục, lấy từ Firebase Console.</li>
          <li>
            Tắt web (Ctrl+C) rồi chạy lại <code>npm run dev</code>.
          </li>
        </ol>
      </section>
    </main>
  )
}

export default ConfigWarning
