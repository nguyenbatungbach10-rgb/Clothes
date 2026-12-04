import { useState } from 'react'
import { logout } from '../auth.js'
import AddItemForm from './AddItemForm.jsx'
import ItemList from './ItemList.jsx'

// Màn hình chính sau khi đăng nhập
function HomeScreen({ user }) {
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

      <AddItemForm uid={user.uid} />
      <ItemList uid={user.uid} />
    </main>
  )
}

// Ảnh đại diện Google. Không có ảnh (hoặc ảnh lỗi) thì hiện chữ cái đầu của tên.
// Rê chuột vào ảnh (trên máy tính) sẽ thấy email đang đăng nhập.
function Avatar({ user }) {
  const [broken, setBroken] = useState(false)
  const name = user.displayName || user.email || '?'
  const tooltip = user.email ? `${name} (${user.email})` : name

  if (user.photoURL && !broken) {
    return (
      <img
        className="avatar"
        src={user.photoURL}
        alt={name}
        title={tooltip}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    )
  }

  return (
    <span
      className="avatar avatar-letter"
      role="img"
      aria-label={name}
      title={tooltip}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export default HomeScreen
