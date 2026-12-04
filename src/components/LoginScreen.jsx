import { useState } from 'react'
import { authErrorMessage, loginWithGoogle } from '../auth.js'
import Brand from './Brand.jsx'
import ClosetArt from './ClosetArt.jsx'
import { GoogleIcon, LockIcon } from './Icons.jsx'

// Màn hình chào: hình minh họa góc tủ đồ và nút "Đăng nhập bằng Google"
function LoginScreen() {
  const [busy, setBusy] = useState(false) // đang mở cửa sổ đăng nhập
  const [error, setError] = useState('')

  async function handleLogin() {
    setBusy(true)
    setError('')
    try {
      await loginWithGoogle()
      // Thành công: App tự chuyển sang màn hình chính, không cần làm gì thêm
    } catch (err) {
      console.error(err)
      setError(authErrorMessage(err) ?? '')
      setBusy(false)
    }
  }

  return (
    <main className="login">
      <div className="login-art">
        <ClosetArt />
      </div>

      <div className="login-panel">
        <div className="login-content">
          <Brand size="lg" />
          <h1 className="login-title">Biết mình có gì, chọn đồ nhanh hơn.</h1>
          <p className="login-subtitle">
            Lưu lại quần áo bạn đang có, xem theo loại và màu, rồi chọn đồ mỗi ngày dễ hơn.
          </p>

          <button type="button" className="btn btn-google" onClick={handleLogin} disabled={busy}>
            <GoogleIcon />
            {busy ? 'Đang mở cửa sổ đăng nhập…' : 'Đăng nhập bằng Google'}
          </button>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <p className="login-note">
            <LockIcon size={16} />
            Chỉ bạn xem được tủ đồ của mình.
          </p>
        </div>
      </div>
    </main>
  )
}

export default LoginScreen
