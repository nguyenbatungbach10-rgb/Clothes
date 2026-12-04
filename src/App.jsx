import './App.css'
import {
  invalidKeys,
  isFirebaseReady,
  missingKeys,
  projectId,
} from './firebase.js'

// Khung báo đã kết nối được Firebase hay chưa
function FirebaseStatus() {
  if (isFirebaseReady) {
    return (
      <section className="card">
        <h2>✅ Firebase đã sẵn sàng</h2>
        <p>
          Dự án: <code>{projectId}</code>
        </p>
      </section>
    )
  }

  return (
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
  )
}

function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>Tủ đồ của tôi</h1>
        <p>Nơi lưu lại quần áo bạn đang có.</p>
      </header>

      <FirebaseStatus />
    </main>
  )
}

export default App
