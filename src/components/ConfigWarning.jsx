import { invalidKeys, missingKeys } from '../firebase.js'

// Hiện khi thiếu hoặc sai cấu hình Firebase (file .env.local)
function ConfigWarning() {
  return (
    <main className="app">
      <h1 className="page-title">Tủ đồ của tôi</h1>

      <section className="card card-warning">
        <h2>⚠️ Chưa kết nối được Firebase</h2>
        {missingKeys.length > 0 && (
          <p>
            Còn thiếu: <code>{missingKeys.join(', ')}</code>
          </p>
        )}
        {invalidKeys.length > 0 && (
          <p>
            Thừa dấu ngoặc kép, dấu phẩy hoặc dấu cách ở:{' '}
            <code>{invalidKeys.join(', ')}</code>
          </p>
        )}
        <p>
          Kiểm tra file <code>.env.local</code> (xem mẫu trong{' '}
          <code>.env.example</code>) rồi chạy lại <code>npm run dev</code>.
        </p>
      </section>
    </main>
  )
}

export default ConfigWarning
