import { useEffect, useRef, useState } from 'react'
import { logout } from '../auth.js'
import Brand from './Brand.jsx'
import { LogOutIcon, PlusIcon } from './Icons.jsx'

// Thanh trên cùng: logo bên trái; nút "Thêm món" (máy tính) và ảnh đại diện bên phải
function TopBar({ user, onAdd }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <div className="topbar-actions">
          <button type="button" className="btn btn-primary btn-sm desktop-only" onClick={onAdd}>
            <PlusIcon size={18} />
            Thêm món
          </button>
          <AccountMenu user={user} />
        </div>
      </div>
    </header>
  )
}

// Bấm vào ảnh đại diện: hiện tên, email và nút đăng xuất
function AccountMenu({ user }) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const name = user.displayName || user.email || 'Tài khoản'

  // Bấm ra ngoài hoặc nhấn Esc thì đóng menu
  useEffect(() => {
    if (!open) return
    const onPointer = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="account" ref={boxRef}>
      <button
        type="button"
        className="account-btn"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Tài khoản: ${name}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar user={user} />
      </button>

      {open && (
        <div className="account-menu">
          <div className="account-who">
            <Avatar user={user} large />
            <div className="account-text">
              <p className="account-name">{name}</p>
              {user.email && user.email !== name && <p className="account-email">{user.email}</p>}
            </div>
          </div>
          <button type="button" className="menu-item" onClick={logout}>
            <LogOutIcon size={18} />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  )
}

// Ảnh đại diện Google. Không có ảnh (hoặc ảnh lỗi) thì hiện chữ cái đầu của tên.
function Avatar({ user, large = false }) {
  const [broken, setBroken] = useState(false)
  const name = user.displayName || user.email || '?'
  const className = large ? 'avatar avatar-lg' : 'avatar'

  if (user.photoURL && !broken) {
    return (
      <img
        className={className}
        src={user.photoURL}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    )
  }
  return (
    <span className={`${className} avatar-letter`} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export default TopBar
