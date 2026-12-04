import './App.css'
import { useCurrentUser } from './auth.js'
import ConfigWarning from './components/ConfigWarning.jsx'
import HomeScreen from './components/HomeScreen.jsx'
import { HangerIcon } from './components/Icons.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import { isFirebaseReady } from './firebase.js'

function App() {
  // Thiếu cấu hình Firebase thì chỉ hiện hướng dẫn sửa
  if (!isFirebaseReady) return <ConfigWarning />

  return <AuthGate />
}

// Chọn màn hình theo trạng thái đăng nhập
function AuthGate() {
  const user = useCurrentUser()

  if (user === undefined) return <Splash />
  if (user === null) return <LoginScreen />
  return <HomeScreen user={user} />
}

// Logo nhấp nháy nhẹ trong lúc kiểm tra đăng nhập
function Splash() {
  return (
    <div className="splash" role="status" aria-label="Đang tải">
      <span className="brand-mark brand-mark-pulse" aria-hidden="true">
        <HangerIcon size={28} strokeWidth="2" />
      </span>
    </div>
  )
}

export default App
