import { useState } from 'react'
import { authErrorMessage, loginWithGoogle } from '../auth.js'
import { seasonOf } from '../outfit.js'
import Brand from './Brand.jsx'
import ClosetArt from './ClosetArt.jsx'
import { Marquee } from './Decor.jsx'
import { GoogleIcon, LockIcon, ShuffleIcon, SparkIcon } from './Icons.jsx'

// Độ rộng các vạch của mã vạch trang trí trên bìa
const BARCODE = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1]

// Màn hình chào, như bìa một số tạp chí thời trang, bên cạnh là nút đăng nhập
function LoginScreen() {
  const [busy, setBusy] = useState(false) // đang mở cửa sổ đăng nhập
  const [error, setError] = useState('')
  const season = seasonOf()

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
    <div className="login-page">
      <Marquee texts={[season.label, 'Tủ đồ của riêng bạn', 'Bảng màu thông minh', 'Gợi ý phối đồ mỗi ngày']} />

      <main className="login">
        {/* Bìa tạp chí */}
        <section className="cover pat pat-houndstooth" aria-label="Tủ đồ">
          <div className="cover-top">
            <span>Số đặc biệt</span>
            <span>{season.label}</span>
          </div>
          <p className="cover-mast" aria-hidden="true">
            Tủ đồ
          </p>
          <div className="cover-art">
            <ClosetArt />
          </div>
          <div className="cover-foot">
            <ul className="cover-lines" aria-hidden="true">
              <li>
                <em>Bảng màu</em> của riêng bạn
              </li>
              <li>
                <em>Phối đồ</em> từ chính tủ của bạn
              </li>
            </ul>
            <svg className="cover-barcode" viewBox="0 0 60 31" aria-hidden="true">
              {BARCODE.reduce(
                (acc, w, i) => {
                  if (i % 2 === 0) acc.bars.push(<rect key={i} x={acc.x} y="0" width={w} height="24" />)
                  acc.x += w
                  return acc
                },
                { x: 0, bars: [] },
              ).bars}
              <text x="0" y="30.5">
                8 936 2026 12
              </text>
            </svg>
          </div>
        </section>

        {/* Đăng nhập */}
        <section className="login-panel">
          <div className="login-content">
            <Brand size="lg" />
            <h1 className="login-title">
              Biết mình có gì, <em>chọn đồ nhanh hơn.</em>
            </h1>
            <p className="login-subtitle">
              Lưu lại quần áo bạn đang có, xem theo loại và màu, rồi nhận gợi ý phối đồ từ chính tủ của mình.
            </p>

            <ul className="login-features">
              <li>
                <SparkIcon size={18} />
                Nhận ra màu từ chữ bạn gõ, kể cả không dấu
              </li>
              <li>
                <ShuffleIcon size={18} />
                Mỗi ngày một bộ phối sẵn, bấm để đổi bộ khác
              </li>
            </ul>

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
        </section>
      </main>
    </div>
  )
}

export default LoginScreen
