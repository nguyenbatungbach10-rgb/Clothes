import { useState } from 'react'
import { logout } from '../auth.js'

// Màn hình chính sau khi đăng nhập
function HomeScreen({ user }) {
  const name = user.displayName || user.email

  return (
    <main className="app">
      <header className="topbar">
        <h1 className="topbar-title">Tủ đồ của tôi</h1>
        <div className="topbar-user">
          <Avatar user={user} />
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      </header>

      <section className="card">
        <h2>Xin chào, {name} 👋</h2>
        <p>
          Bạn đang đăng nhập bằng <strong>{user.email}</strong>.
        </p>
        <p className="muted">
          Tủ đồ đang trống. Bước sau sẽ làm chức năng thêm quần áo.
        </p>
      </section>
    </main>
  )
}

// Ảnh đại diện Google. Không có ảnh (hoặc ảnh lỗi) thì hiện chữ cái đầu của tên.
function Avatar({ user }) {
  const [broken, setBroken] = useState(false)
  const name = user.displayName || user.email || '?'

  if (user.photoURL && !broken) {
    return (
      <img
        className="avatar"
        src={user.photoURL}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    )
  }

  return (
    <span className="avatar avatar-letter" role="img" aria-label={name}>
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export default HomeScreen
